# AGENTS.md: Kiko in Unity (for Codex)

Copy this file and the `kiko-state-system/data/` and `kiko-state-system/assets/` folders into the Unity project (suggested: `Assets/Kiko/`). Put this file at the Unity repo root so Codex reads it.

## Goal
Add **Kiko**, a 2D layered chef mascot, to our Meta Quest 3 mixed reality cooking app. Kiko floats beside the user, waits to be activated, idles with small animations, and shows a tip for each recipe step in a frosted-glass text bubble. Kiko's behavior is driven by data files so design can tune it without code changes.

## Fill these in first (ask the team if unknown)
- Unity version: `____` (recommended Unity 6 LTS)
- Render pipeline: `____` (recommended URP)
- Meta XR SDK version: `____` (Meta XR All-in-One SDK; Interaction SDK for poke/pinch)
- Tween library: none for character motion. Port `src/runtime/kikoRuntime.ts` to `KikoRuntime.cs` (see UNITY_HANDOFF.md)
- Where recipe step progress lives: `____` (script/class name that knows the current step)

## Source of truth
| File | Purpose |
|---|---|
| `Assets/Kiko/Data/kiko-states.json` | States, eye sets, glyphs, keyframe tracks, loops, transitions, easing. **Do not hard-code these values.** |
| `Assets/Kiko/Data/kiko-geometry.json` | Part positions, pivots, anchors (Figma 2048 canvas units). |
| `Assets/Kiko/Data/kiko-tokens.json` | Colors, type, radii. |
| `Assets/Kiko/Data/tips.json` | Per-step tip text, Kiko state, target, hazard. |
| `docs/03_MOTION_SPEC.md` | Exact runtime semantics. Implement them the same way the web viewer does. |
| `docs/02_STATE_SYSTEM.md`, `docs/07_TIP_BUBBLE_SPEC.md`, `docs/08_AR_PLACEMENT_AND_INTERACTION.md` | Behavior details. |

A web **state viewer** plays the intended motion for every state. Link: https://kiko-state-system.vercel.app. When in doubt, match the viewer.

## Architecture
```
Assets/Kiko/
  Art/            PNG sprites (body, hat band, hat crown, eye sets, glyphs, shadow, glow)
  Data/           JSON files above (TextAsset)
  Fonts/          Nunito Bold SDF (TextMeshPro)
  Prefabs/Kiko.prefab
  Scripts/
    KikoData.cs           // data classes + JSON loading (Newtonsoft JSON via com.unity.nuget.newtonsoft-json; JsonUtility cannot parse nested arrays)
    KikoRuntime.cs        // pure C#: state machine, keyframe tracks, easing, loops, blinks, transitions -> outputs a Pose
    KikoRig.cs            // MonoBehaviour: applies Pose to child transforms/sprites each frame
    KikoController.cs     // public API used by the app: Activate(), ShowStep(step), CompleteStep(), Hazard(on), Dismiss(), LookAt(Transform)
    KikoFollow.cs         // lazy-follow placement + billboard
    KikoTipBubble.cs      // world-space bubble, chip variants, text reveal
    KikoActivation.cs     // poke / pinch / gaze-dwell hooks (Meta Interaction SDK)
```

### Prefab hierarchy
```
Kiko (KikoController, KikoFollow)
  Billboard (faces camera, yaw only)
    Shadow (SpriteRenderer)
    Glow (SpriteRenderer)
    Body (pivot bottom-center) (SpriteRenderer)
      Hat (pivot bottom-center of hat)
        HatBand (SpriteRenderer)
        HatCrown (SpriteRenderer)
      Eyes
        EyeL (pivot center) (SpriteRenderer, swaps sprite by eye set)
        EyeR (pivot center)
    GlyphAnchor (follows Body position only, not its scale)
      Glyph (SpriteRenderer or small animated child objects)
    Bubble (world-space Canvas + TextMeshPro)
```
- Use **pivot GameObjects** to get the pivots from `kiko-geometry.json` (convert Figma units: `meters = figmaUnits / 892 * kikoHeightMeters`, y flipped).
- Sorting: shadow < glow < body < hat band < hat crown < eyes < glyph. Use a Sorting Group on `Billboard`.

### Runtime rules (summary; full detail in 03_MOTION_SPEC.md)
- Tracks: `[[time, value, ease]]`, ease applies **into** that key. Hold first value before, last value after.
- Loops: bob (y sine), sway (rot sine), breathe (sy sine, sx inverse half).
- Compose: rest, then hold, then tracks, then loop. Positions/rotations add, scales/opacity multiply.
- Hat follow-through in loops: copy body bob with 0.12 s lag, rot = 1.4 x sway lagged 0.10 s.
- Blinks: random 2.2 to 5.0 s, close 0.06, hold 0.04, open 0.10, 15% double blink, right eye 0.03 s later. Not during `sleepy`/`happy`.
- Transitions: loop blend 0.18 s. `activate`, `stepDone`, `celebrate`, `dismiss` can't be interrupted, except by `careful`.
- Distances are fractions of Kiko height. Rotations in degrees, positive = counterclockwise (local Z).
- Keep `KikoRuntime.cs` free of UnityEngine scene calls so it is testable in EditMode tests.

## Public API (what the rest of the app calls)
```csharp
kiko.Activate();                 // dormant -> activate -> idle (or tip if a step is pending)
kiko.ShowStep(stepData);         // sets bubble text/chip, enters tip / lookAt / careful / unsure / thinking per tips.json
kiko.CompleteStep();             // stepDone -> next step or idle; last step -> celebrate
kiko.SetHazard(bool active);     // careful on/off (safety override)
kiko.LookAt(Transform target);   // lookAt with lean + eye offset toward target
kiko.Dismiss();                  // dismiss -> dormant
event Action<string> OnStateChanged;
```

## Placement (see 08 doc)
- 0.18 m tall, ~0.6 m from the user, left side, 15 to 25 cm below eye level.
- Lazy follow: re-center when outside a 35 degree cone or after 0.5 m of walking, glide 0.8 s.
- Never occlude hands or the current target.

## Art import settings
- Texture Type: Sprite (2D and UI), Alpha Is Transparency on, Mesh Type: Full Rect, mipmaps on (world-space), Wrap: Clamp, Compression: ASTC (Android), Filter: Bilinear.
- Pack all Kiko sprites into one Sprite Atlas.
- Pixels Per Unit chosen so Kiko's full height = 0.18 units, or scale the root.
- Material: unlit sprite material (URP 2D Sprite-Unlit or Universal Render Pipeline/Unlit with transparency). Passthrough looks best unlit.

## Performance (Quest)
- No live background blur on the bubble. Use a translucent sprite.
- Keep overdraw small: trimmed sprites, few transparent layers.
- One `KikoRuntime.Update(dt)` per frame, no allocations in the loop.

## Acceptance criteria
- [ ] Every state in `kiko-states.json` plays and matches the web viewer.
- [ ] Changing a value in the JSON changes Kiko's motion with no code changes.
- [ ] Activation works by poke and pinch (gaze dwell if time allows).
- [ ] Tips from `tips.json` show in the bubble in order. Done advances. Last step celebrates.
- [ ] Hazard steps show `careful` with the warning chip.
- [ ] Kiko never blocks the user's hands or the target object.
- [ ] Stable 72 fps on Quest 3 with Kiko active.
- [ ] No em dashes in any user-facing text.
