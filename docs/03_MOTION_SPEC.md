# 03 Motion Spec

All numbers here are generated from `data/kiko-states.json`. If they ever disagree, **the JSON wins**.

## Units
- **Time:** seconds from the moment a state is entered.
- **Distance:** fraction of Kiko's height. 1.0 = Kiko height = 892 Figma units. In AR, Kiko is ~0.18 m tall, so 0.05 = 9 mm. On a web stage, multiply by Kiko's rendered pixel height.
- **Rotation:** degrees, positive = counterclockwise (Figma and web convention). Unity's Z rotation is also counterclockwise for a camera-facing sprite, so values carry over directly.
- **Scale:** multiplier, 1 = rest.

## Character rig (layers and pivots)
```
KikoRoot            (billboard; position in world)
  Shadow            (on the "ground" below Kiko; pivot center)
  Glow              (behind body; pivot center)
  Body              (pivot: bottom center)   <- squash/stretch, hop, lean, spin
    Hat             (pivot: bottom center of hat) <- follow-through
      HatBand
      HatCrown
    Eyes
      EyeL          (pivot: center)          <- blink, eye sets
      EyeR          (pivot: center)
  GlyphAnchor       (top-right of hat; follows body position, NOT its squash)
  Bubble            (world-space UI, see 07_TIP_BUBBLE_SPEC.md)
```
Pivot coordinates are in `data/kiko-geometry.json`.

## Runtime semantics (implement exactly this, on web and in Unity)
1. **Keyframe tracks.** `tracks["target.property"] = [[t, value, ease], ...]`.
   - Between key *i-1* and key *i*, interpolate with the **ease on key i** ("ease into this key").
   - Before the first key, hold the first value. After the last key, hold the last value.
   - A key with no ease uses `linear`.
2. **Easing.** Named easings are cubic beziers (`easings` in the JSON). `spring` is a damped spring (stiffness 160, damping 11, mass 1) evaluated from 0 to 1 over the segment; let it settle naturally (it may finish slightly after the key time, which is fine).
3. **Loops.** Each loop state defines sinusoids, evaluated from the time the state started:
   - `bob`: `y += amp * sin(2π t / period)`
   - `sway`: `rot += deg * sin(2π t / period + 0.7)`
   - `breathe`: `sy *= 1 + amp * sin(2π t / period)`, `sx *= 1 - 0.5 * amp * sin(...)` (volume preserving)
   - `glow` (dormant): glow opacity oscillates between min and max.
4. **Composition order** for the body each frame: `rest` values, then `hold` values, then entry `tracks`, then `loop` offsets. Positions and rotations **add**, scales **multiply**, opacity **multiplies**.
5. **Entry then loop.** For `entryThenLoop` states, the loop fades in over 0.3 s after the last track key so there is no pop.
6. **Hat follow-through in loops.** The hat copies the body bob with a **0.12 s lag** and adds `rot = 1.4 x sway`, lagged 0.10 s. This makes the hat feel soft without extra keyframes.
7. **Shadow.** Shadow scaleX and opacity respond to Kiko's height above rest: per 1.0 of height, scale changes by -0.6 and opacity by -0.5 (clamped). Entry tracks on the shadow override this.
8. **Blinks.** When `eyes.blink` is true: wait a random interval between `intervalMin` and `intervalMax` (times `blinkIntervalScale` if present), then eyes scaleY 1 -> 0.1 over 0.06 s, hold 0.04 s, back over 0.10 s. 15% chance of a double blink. The right eye starts 0.03 s after the left. No blinks during closed eye sets (`sleepy`, `happy`) or one-shots unless specified.
9. **Eye sets.** Switch eye sets at the midpoint of a transition, hidden by a quick close (scaleY to 0.1 over 0.06 s, swap, reopen). Eye offsets are in fraction of Kiko height.
10. **Speed control.** A global `timeScale` multiplies delta time (viewer slider, Unity debug).
11. **Transitions.** Loop to loop: blend loop parameters over `loopBlendSeconds` (0.18 s). One-shots in `nonInterruptible` run to the end, except `careful` (safety override).

## Feel guidelines (when tuning)
- Squash and stretch should keep visual volume: when sy goes up, sx goes down by roughly half as much.
- Anticipation before big moves (a small squash before a hop).
- Overshoot on landings and pop-ins, then settle in 1 to 3 smaller bounces.
- The hat always lags the body by 0.05 to 0.15 s.
- Idle should be barely noticeable. If people comment on idle motion, it is too big.
- UI motion (bubble, chips) is short: 0.2 to 0.5 s.

## Easings

| name | cubic-bezier / spring | Unity (DOTween) equivalent |
|---|---|---|
| `linear` | `[0, 0, 1, 1]` | Ease.Linear |
| `smooth` | `[0.33, 0, 0.2, 1]` | Ease.OutCubic (closest) |
| `out` | `[0.22, 1, 0.36, 1]` | Ease.OutQuint |
| `in` | `[0.55, 0, 1, 0.45]` | Ease.InCubic |
| `inOut` | `[0.65, 0, 0.35, 1]` | Ease.InOutCubic |
| `back` | `[0.34, 1.56, 0.64, 1]` | Ease.OutBack (overshoot ~1.7) |
| `spring` | `{'stiffness': 160, 'damping': 11, 'mass': 1}` | Custom spring (see 03_MOTION_SPEC.md) or Ease.OutElastic with low amplitude |

## Per-state values

### `dormant` (Dormant)

- **Type:** loop
- **Trigger:** App start, after dismiss, or long inactivity. Waiting to be activated.
- **Eyes:** `sleepy`, blinks off
- **Glyph:** `zzz`
- **Bubble:** no
- **Rest pose:** {'scale': 0.8, 'opacity': 0.75, 'saturation': 0.7}
- **Loop:** bob 0.012 every 3.6 s, sway 1.0 deg every 7.0 s, breathe 0.01 every 4.0 s, glow {'opacityMin': 0.25, 'opacityMax': 0.6, 'period': 2.4}
- **Next:** {'onActivate': 'activate'}

### `activate` (Wake up)

- **Type:** oneShot, duration 1.6 s
- **Trigger:** User pinches, pokes, or gazes at Kiko for 0.6 s.
- **Eyes:** `open`, blinks off. Eyes are closed (scaleY 0.1) until landing, then pop open. Blinks resume in idle.
- **Glyph:** `sparkle` (enters at 0.85 s)
- **Bubble:** no
- **Next:** {'default': 'idle', 'ifStepPending': 'tip'}

| track | keyframes `time: value (ease)` |
|---|---|
| `body.opacity` | 0: 0, 0.16: 1 (out) |
| `body.y` | 0: 0.1794, 0.38: -0.0785 (out), 0.64: 0.0785 (in), 0.8: -0.0291 (out), 0.96: 0.0101 (inOut), 1.12: 0.0 (inOut) |
| `body.sx` | 0: 0.35, 0.38: 0.86 (out), 0.64: 1.18 (in), 0.8: 0.95 (out), 0.96: 1.03 (inOut), 1.12: 1 (inOut) |
| `body.sy` | 0: 0.35, 0.38: 1.14 (out), 0.64: 0.84 (in), 0.8: 1.06 (out), 0.96: 0.98 (inOut), 1.12: 1 (inOut) |
| `body.rot` | 0: 10, 0.38: -4 (out), 0.64: 0 (in) |
| `hat.y` | 0: 0, 0.38: 0.0202 (out), 0.7: 0.0291 (in), 0.88: -0.0583 (out), 1.06: 0.009 (in), 1.22: 0 (out) |
| `hat.rot` | 0.7: 0, 0.88: 9 (out), 1.04: -6 (inOut), 1.2: 3 (inOut), 1.36: 0 (inOut) |
| `eyes.sy` | 0: 0.1, 0.74: 0.1, 0.9: 1.15 (out), 1.02: 1 (inOut) |
| `shadow.sx` | 0: 0.3, 0.38: 0.6 (out), 0.64: 1.15 (in), 0.8: 0.9 (out), 1.12: 1 (inOut) |
| `shadow.opacity` | 0: 0, 0.38: 0.35 (out), 0.64: 1 (in) |
| `glow.opacity` | 0: 0.6, 0.5: 0 (out) |

### `idle` (Idle)

- **Type:** loop
- **Trigger:** Between steps, nothing to say.
- **Eyes:** `open`, blinks on
- **Glyph:** none
- **Bubble:** no
- **Loop:** bob 0.016 every 2.6 s, sway 1.5 deg every 5.2 s, breathe 0.012 every 3.0 s
- **Next:** {'afterIdleSeconds': 45, 'to': 'dismiss'}

### `listening` (Listening)

- **Type:** loop
- **Trigger:** User is speaking or a voice command is being captured.
- **Eyes:** `wide`, blinks on
- **Glyph:** `listen` (optional)
- **Bubble:** no
- **Rest pose:** {'scale': 1.03, 'rot': -3}
- **Loop:** bob 0.008 every 0.9 s, sway 0.8 deg every 3.0 s, breathe 0.01 every 2.0 s
- **Next:** {'default': 'thinking'}

### `thinking` (Thinking)

- **Type:** loop
- **Trigger:** Loading or preparing the next tip, or scanning the kitchen.
- **Eyes:** `lookUp`, blinks on
- **Glyph:** `ellipsis`
- **Bubble:** no
- **Rest pose:** {'rot': 4}
- **Loop:** bob 0.01 every 3.2 s, sway 2.5 deg every 4.4 s, breathe 0.012 every 3.0 s
- **Next:** {'default': 'tip', 'ifNeedsInput': 'unsure'}

### `tip` (Giving a tip)

- **Type:** entryThenLoop
- **Trigger:** A new step starts and its tip is shown.
- **Eyes:** `open`, blinks on, moment: `happy` from 0.3 s to 0.8 s
- **Glyph:** none
- **Bubble:** yes, opens at 0.15 s
- **Loop:** bob 0.016 every 2.6 s, sway 1.5 deg every 5.2 s, breathe 0.012 every 3.0 s
- **Next:** {'onStepComplete': 'stepDone', 'onTarget': 'lookAt', 'onHazard': 'careful'}

| track | keyframes `time: value (ease)` |
|---|---|
| `body.y` | 0: 0, 0.12: -0.0448 (out), 0.28: 0.0045 (in), 0.4: 0 (out) |
| `body.sx` | 0: 1, 0.12: 0.94 (out), 0.28: 1.08 (in), 0.4: 1 (out) |
| `body.sy` | 0: 1, 0.12: 1.07 (out), 0.28: 0.92 (in), 0.4: 1 (out) |
| `hat.y` | 0.12: 0, 0.26: -0.0224 (out), 0.44: 0 (in) |
| `hat.rot` | 0.26: 0, 0.4: -6 (out), 0.56: 3 (inOut), 0.7: 0 (inOut) |

### `lookAt` (Look here)

- **Type:** entryThenLoop
- **Trigger:** The current tip refers to a real object (onion, pot, pan). Needs a target direction.
- **Eyes:** `lookAt`, blinks on
- **Glyph:** `arrow` (optional)
- **Bubble:** yes
- **Held pose:** {'body.rot': -9, 'body.x': 0.0336}
- **Loop:** bob 0.012 every 2.6 s, sway 0.8 deg every 5.2 s, breathe 0.012 every 3.0 s
- **Notes:** Lean direction and eye offset follow the target direction. -9 deg and +x are for a target to Kiko's right. Mirror for a target on the left.
- **Next:** {'onTargetCleared': 'tip'}

| track | keyframes `time: value (ease)` |
|---|---|
| `body.rot` | 0: 0, 0.3: -9 (spring) |
| `body.x` | 0: 0, 0.3: 0.0336 (spring) |
| `hat.rot` | 0.15: 0, 0.3: -6 (out), 0.54: 0 (inOut) |
| `eyes.x` | 0: 0, 0.2: 1 (out) |
| `eyes.y` | 0: 0, 0.2: 1 (out) |

### `careful` (Careful)

- **Type:** entryThenLoop
- **Trigger:** Knife, heat, boiling water, or a hot pan. Can interrupt any state except dismiss.
- **Eyes:** `wide`, blinks on
- **Glyph:** `exclaim`
- **Bubble:** yes, variant `warning`
- **Loop:** bob 0.01 every 1.8 s, sway 0.6 deg every 3.0 s, breathe 0.012 every 3.0 s
- **Next:** {'onHazardCleared': 'tip'}

| track | keyframes `time: value (ease)` |
|---|---|
| `body.sx` | 0: 1, 0.08: 0.95 (out), 0.3: 1 (out) |
| `body.sy` | 0: 1, 0.08: 1.08 (out), 0.3: 1 (out) |
| `body.x` | 0.08: 0, 0.13: 0.01 (inOut), 0.18: -0.01 (inOut), 0.23: 0.008 (inOut), 0.28: -0.006 (inOut), 0.33: 0 (inOut) |
| `hat.rot` | 0.08: 0, 0.18: -5 (out), 0.3: 3 (inOut), 0.42: 0 (inOut) |

### `unsure` (Unsure)

- **Type:** loop
- **Trigger:** Kiko needs input, did not understand, or asks the user a question.
- **Eyes:** `uneven`, blinks on
- **Glyph:** `question`
- **Bubble:** yes, variant `question`
- **Rest pose:** {'rot': 8}
- **Loop:** bob 0.012 every 2.4 s, sway 3.0 deg every 2.4 s, breathe 0.012 every 3.0 s
- **Next:** {'onAnswer': 'listening', 'default': 'tip'}

### `stepDone` (Step done)

- **Type:** oneShot, duration 1.6 s
- **Trigger:** User completes a step.
- **Eyes:** `happy`, blinks off
- **Glyph:** `check` (enters at 0.17 s)
- **Bubble:** no
- **Next:** {'default': 'idle', 'ifNextStep': 'tip'}

| track | keyframes `time: value (ease)` |
|---|---|
| `body.y` | 0: 0, 0.09: 0.0045 (out), 0.26: -0.0516 (out), 0.46: 0.0045 (in), 0.59: 0 (out) |
| `body.sx` | 0: 1, 0.09: 1.1 (out), 0.17: 0.92 (out), 0.37: 1.12 (in), 0.53: 1 (out) |
| `body.sy` | 0: 1, 0.09: 0.88 (out), 0.17: 1.08 (out), 0.37: 0.86 (in), 0.53: 1 (out) |
| `body.rot` | 0: 0, 0.17: 6 (out), 0.5: 0 (inOut) |
| `hat.y` | 0.17: 0, 0.31: -0.0179 (out), 0.49: 0 (in) |
| `hat.rot` | 0.31: 0, 0.45: 7 (out), 0.65: -3 (inOut), 0.81: 0 (inOut) |
| `shadow.sx` | 0: 1, 0.17: 0.7 (out), 0.37: 1.12 (in), 0.55: 1 (out) |

### `celebrate` (Celebrate)

- **Type:** oneShot, duration 2.4 s
- **Trigger:** Recipe complete.
- **Eyes:** `happy`, blinks off
- **Glyph:** `sparkle` (enters at 0.8 s)
- **Bubble:** yes
- **Next:** {'default': 'idle'}

| track | keyframes `time: value (ease)` |
|---|---|
| `body.y` | 0: 0, 0.12: 0.0067 (out), 0.45: -0.1233 (out), 0.8: 0.0067 (in), 0.95: 0 (out) |
| `body.sx` | 0: 1, 0.12: 1.12 (out), 0.25: 0.9 (out), 0.8: 1.14 (in), 1.0: 1 (out) |
| `body.sy` | 0: 1, 0.12: 0.86 (out), 0.25: 1.1 (out), 0.8: 0.86 (in), 1.0: 1 (out) |
| `body.rot` | 0.2: 0, 0.75: -360 (inOut) |
| `hat.y` | 0.75: 0, 0.92: -0.0336 (out), 1.12: 0 (in) |
| `hat.rot` | 0.92: 0, 1.06: -9 (out), 1.24: 6 (inOut), 1.42: -3 (inOut), 1.58: 0 (inOut) |
| `shadow.sx` | 0: 1, 0.45: 0.55 (out), 0.8: 1.15 (in), 1.0: 1 (out) |
| `shadow.opacity` | 0: 1, 0.45: 0.45 (out), 0.8: 1 (in) |

### `dismiss` (Go to sleep)

- **Type:** oneShot, duration 0.45 s
- **Trigger:** User dismisses Kiko or auto-sleep after inactivity.
- **Eyes:** `sleepy`, blinks off
- **Glyph:** none
- **Bubble:** no
- **Next:** {'default': 'dormant'}

| track | keyframes `time: value (ease)` |
|---|---|
| `body.sx` | 0: 1, 0.12: 1.1 (out), 0.45: 0.35 (in) |
| `body.sy` | 0: 1, 0.12: 0.9 (out), 0.45: 0.35 (in) |
| `body.opacity` | 0.2: 1, 0.45: 0 (in) |
| `shadow.opacity` | 0: 1, 0.45: 0 (in) |

## Defaults

```json
{
  "blink": {
    "intervalMin": 2.2,
    "intervalMax": 5.0,
    "close": 0.06,
    "hold": 0.04,
    "open": 0.1,
    "doubleBlinkChance": 0.15,
    "eyeOffsetSeconds": 0.03
  },
  "hatFollowThrough": {
    "loopPhaseLagSeconds": 0.12,
    "loopRotMultiplier": 1.4,
    "loopRotLagSeconds": 0.1
  },
  "shadow": {
    "scaleWithHeight": -0.6,
    "opacityWithHeight": -0.5,
    "note": "Shadow shrinks and fades as Kiko rises (per unit of Kiko height)."
  },
  "autoSleepSeconds": 45,
  "kikoHeightMetersInAR": 0.18,
  "figmaUnitsPerKikoHeight": 892.0
}
```
