# Unity Handoff: Kiko

Read this first if you are the agent (or person) adding Kiko to the AR Cooking 101 Unity project on Meta Quest 3. It explains which files matter, the order to read them in, and how to port the motion so Unity matches the approved web viewer exactly.

**Live viewer:** https://kiko-state-system.vercel.app
Every state plays there with its exact values. When in doubt, match the viewer.

## TL;DR
1. Copy `data/` and `assets/` into the Unity project (suggested `Assets/Kiko/Data` and `Assets/Kiko/Art`).
2. Copy `handoff/unity/AGENTS.md` to the Unity repo root. It covers the full architecture, prefab hierarchy, public API, placement, import settings and acceptance criteria.
3. Port `src/runtime/kikoRuntime.ts` to `KikoRuntime.cs` line by line (details below). Do not re-derive the motion from the docs or use DOTween for character motion: the TypeScript runtime is the reference implementation.
4. Port `src/runtime/kikoRuntime.check.ts` to EditMode tests to prove the port behaves the same.
5. Load the JSON files at runtime as TextAssets. Never retype values into C#.

## Read in this order
| # | File | Why |
|---|---|---|
| 1 | `handoff/unity/AGENTS.md` | Unity architecture, prefab, API, placement, import settings, acceptance criteria. |
| 2 | `docs/03_MOTION_SPEC.md` | "Runtime semantics": the rules both runtimes implement. |
| 3 | `src/runtime/kikoRuntime.ts` | The reference implementation of those rules. Port this. |
| 4 | `data/kiko-states.json` | States, tracks, loops, eye sets, glyphs, transitions, easings. Single source of truth. |
| 5 | `data/kiko-geometry.json` | Part positions, pivots and anchors in Figma units (Kiko height H = 892). |
| 6 | `docs/02_STATE_SYSTEM.md`, `04_GLYPH_SYSTEM.md`, `07_TIP_BUBBLE_SPEC.md`, `08_AR_PLACEMENT_AND_INTERACTION.md` | Behaviour detail per area. |
| 7 | `data/tips.json` | Recipe steps: tip text, chip, Kiko state, hazard. |
| 8 | `src/App.tsx` (the "Recipe run" functions `activate`, `done`, `toggleHazard`) | How the app side drives the runtime with `request()`. This is what `KikoController` should do. |

Everything else in `src/` (React, SVG, CSS) is web rendering only and has no Unity equivalent. `KikoRig.cs` replaces it.

## Porting the runtime to C#
`kikoRuntime.ts` is about 540 lines, has no DOM or library code, and was written to translate directly.

| TypeScript | C# |
|---|---|
| `type Key = [number, number, string?]` | `struct Key { float t; float v; string ease; }` parsed from the JSON array |
| interfaces (`StateDef`, `LoopDef`, `EyeSetDef`, `GlyphDef`, `KikoData`) | plain classes in `KikoData.cs`, deserialised with Newtonsoft (JsonUtility cannot read nested arrays) |
| `Pose`, `EyePose`, `GlyphPart` | structs or classes reused every frame (no allocation per frame) |
| `cubicBezier`, `springValue`, `easeProgress`, `sampleTrack` | static methods, same maths |
| `bobAt`, `swayAt`, `breatheAt` | static methods, same maths. Note the `+ 0.7` phase on sway. |
| `evalGlyph(...)` | static method returning parts into a reused list |
| `class KikoRuntime` with `setState`, `request`, `update(dt)`, `pose()` | same class, same method names |
| `rng` constructor option | `System.Random` with an optional seed, so tests are repeatable |
| `Math.sin`, `Math.PI` | `Mathf.Sin`, `Mathf.PI`, or `System.Math` to keep the class free of UnityEngine |

Keep `KikoRuntime.cs` free of scene calls so it runs in EditMode tests. `KikoRig.cs` reads the Pose each frame and applies it to transforms and sprites.

### Units in the Pose
- Distances are fractions of Kiko's height. Multiply by Kiko's height in metres (0.18).
- Rotations are in degrees, with positive meaning counterclockwise.
- Geometry is in Figma units. Convert with `meters = figmaUnits / 892 * 0.18`, flipping y (Figma y points down).

## Judgement calls the docs do not settle
The web runtime made these choices. Unity should copy them so both match. Raise them with the team if they look wrong.

1. **A track replaces a held value on the same property.** If a state has both `hold.x` and a track `x`, the track wins (used by `lookAt`).
2. **`eyes.x` / `eyes.y` tracks scale the eye set's offset.** 0 means centred and 1 means the full look offset. They are not absolute positions.
3. **Sparkle burst positions are constants in the runtime**, not in the JSON (search for `shortcut:` in `kikoRuntime.ts`). Copy them as-is.
4. **The Listening glyph arcs open to the right `)))`.** They are concentric around the glyph anchor and each pulses outward.

## Behaviour checklist (what the self-check verifies)
`npm test` runs `kikoRuntime.check.ts` and prints `ok: 12 states`. Port these as tests:
- **Easing and tracks:** easing curves hit their endpoints, and tracks hold their first and last values outside their range.
- **Every state:** plays with finite values.
- **`activate`:** lands at the rest pose.
- **Interruptions:** non-interruptible one-shots (`activate`, `stepDone`, `celebrate`, `dismiss`) queue other requests, but `careful` interrupts them.
- **Glyphs:** the old glyph finishes exiting before the new one enters.
- **Blinks:** none while dormant.
- **`celebrate`:** the spin does not unwind on the way out.

## Art status
- **Done:** body, hat band, hat crown and the open eye (`assets/svg/`). Export these as PNGs for Unity (see `docs/05_ART_EXPORT_CHECKLIST.md`).
- **Not drawn yet:**
  - the eye sets `sleepy`, `happy`, `wide`, `small` and `blink`;
  - all glyphs.

  The web viewer draws these in code from the definitions in `kiko-states.json` (see `src/render/KikoSvg.tsx` for the shapes). Unity needs either PNG exports from Figma (names in the checklist) or matching placeholder sprites.

## Rules to keep
- **Source of truth:** `kiko-states.json` is the single source of truth. Change the JSON, not the code.
- **Team approval:** ask the team before adding a state, renaming a state id or changing the JSON schema. The viewer depends on them too.
- **Bubble:** no live background blur on Quest. Use a translucent sprite.
- **Text:** no em dashes in any user-facing text.

## Running the viewer locally
```bash
npm install
npm run dev
```
Then open http://localhost:5173. Arrow keys step through states, space pauses, and period steps one frame. `npm test` runs the runtime self-check.
