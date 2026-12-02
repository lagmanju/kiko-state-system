# 02 State System

Kiko has **11 states** plus one exit transition. Each state is defined by four layers:

1. **Eyes** (an eye set, plus blink behavior)
2. **Body** (an entry move and/or a loop)
3. **Glyph** (optional floating punctuation, top-right of the hat)
4. **Bubble** (whether the tip bubble is shown)

Exact numbers live in `data/kiko-states.json` and `docs/03_MOTION_SPEC.md`. This doc is the human-readable overview.

## State table

| id | Label | Triggered when | Eyes | Body | Glyph | Bubble | Type | Next |
|---|---|---|---|---|---|---|---|---|
| `dormant` | Dormant | App start, after dismiss, or long inactivity | `sleepy` (closed down arcs), slow blink-free | 80% size, 75% opacity, slow float, soft glow pulse | `zzz` (slow drift) | no | loop | `activate` on user activation |
| `activate` | Wake up | User pinches, pokes, or gazes at Kiko for 0.6 s | `open` after landing (eyes pop open with overshoot) | Squash and stretch pop-in, hat lags and wobbles, ground shadow grows | `sparkle` burst at 0.85 s | no | one-shot (1.6 s) | `idle` (or `tip` if a step is waiting) |
| `idle` | Idle | Between steps, nothing to say | `open`, random blinks | Gentle bob, slight sway, subtle breathing | none | no | loop | any |
| `listening` | Listening | User is speaking or a voice command is being captured | `wide` (scaleY 1.1, nudged up) | Leans in, tiny nods | `listen` (3 arcs) optional | no | loop | `thinking` |
| `thinking` | Thinking | Loading or preparing the next tip, scanning the kitchen | `lookUp` (eyes drift up and right) | Slow tilt, slower bob | `ellipsis` (dots bounce in sequence) | no | loop | `tip`, `unsure` |
| `tip` | Giving a tip | A new step starts and its tip is shown | `open`, brief `happy` squint as the bubble opens | Small hop as bubble springs open, then idle loop | none (bubble has a ✦ chip) | **yes** | entry + loop | `idle`, `lookAt`, `careful` |
| `lookAt` | Look here | The tip refers to a real object (onion, pot, pan) | `lookAt` (eyes shift toward target) | Leans toward target, drifts slightly toward it | none, optional `arrow` | yes (if tip active) | loop | `tip`, `idle` |
| `careful` | Careful | Knife, heat, boiling water, hot pan | `wide` (scaleY 1.2) | Quick stiffen, small shake, then alert hover | `exclaim` (pops and shakes) | yes (warning text) | entry + loop | `tip`, `idle` |
| `unsure` | Unsure | Kiko needs input, did not understand, or asks a question ("Is the water boiling?") | `uneven` (one eye smaller, tilted) | Head tilt held, slow wobble | `question` (wobbles) | yes (question text) | loop | `listening`, `tip` |
| `stepDone` | Step done | User completes a step | `happy` (^ ^) | Anticipation squash, hop, land squash, hat bounce | `check` (draws on) | no | one-shot (1.6 s) | `idle` or next `tip` |
| `celebrate` | Celebrate | Recipe complete | `happy` | Big hop with a spin, sparkles burst, extra hat wobble | `sparkle` x4 burst | optional ("You did it!") | one-shot (2.4 s) | `idle` |
| `dismiss` | (transition) | User dismisses Kiko or Kiko auto-sleeps | `sleepy` | Small squash, shrink to 35% and fade | none | no | one-shot (0.45 s) | `dormant` |

## Transition rules
- Default crossfade between loops: **0.18 s** blend of body loop parameters, eyes switch at the midpoint.
- One-shot states (`activate`, `stepDone`, `celebrate`, `dismiss`) **cannot be interrupted**, except `careful` may interrupt `stepDone` and `celebrate` (safety first).
- Glyphs exit before the next glyph enters (exit 0.15 s, then enter).
- The bubble stays open across `tip` <-> `lookAt` <-> `careful` <-> `unsure`, and only its text and chip update.
- After 45 s with no interaction in `idle`, Kiko goes `dismiss` -> `dormant` (value in `defaults.autoSleepSeconds`).

## State machine (allowed transitions)
```
dormant --(activate input)--> activate --> idle
idle <--> listening --> thinking --> tip
thinking --> unsure
tip <--> lookAt
tip <--> careful
tip <--> unsure
tip --> stepDone --> tip (next step) | idle
any loop state --> careful (safety override)
last step done --> celebrate --> idle
idle --(timeout or user dismiss)--> dismiss --> dormant
```

## Eye sets (summary)
| id | Look | Use |
|---|---|---|
| `open` | Original oval eyes | default |
| `blink` | Eyes squashed to 10% height | blinking frame |
| `sleepy` | Closed, downward arcs (like a calm smile on its side, ‿) | dormant, dismiss |
| `happy` | Closed, upward arcs (^ ^) | stepDone, celebrate, tip moment |
| `wide` | Open, scaled up 10 to 20% | listening, careful |
| `lookUp` | Open, shifted up and right | thinking |
| `lookAt` | Open, shifted toward a target direction | lookAt |
| `uneven` | Left normal, right 75% height and raised | unsure |

Full definitions with offsets are in `data/kiko-states.json` -> `eyeSets`.

## Mapping to the reference character's states
Reference: Idle, Working, Waiting, Blocked, Thinking, Done, Listening, Searching, Responding, Understanding, Happy, Excited, Empathetic, Unsure, Surprised, Celebrating, Stretch, Spin.
Kiko keeps the ones a cooking assistant needs: Idle, Listening, Thinking (covers Working/Searching), Unsure (covers Waiting for input), Careful (covers Blocked/Surprised as a warning), Step done (Done/Happy), Celebrate (Excited/Celebrating/Spin). Stretch is used inside `activate`. Empathetic and Understanding are not needed for v1.
