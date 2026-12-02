# CLAUDE.md: Kiko State System

You are helping build the **Kiko state viewer site** and keep the **Kiko state system** consistent for a Unity (Meta Quest 3) port.

## Read first
1. `docs/01_PROJECT_BRIEF.md`
2. `docs/02_STATE_SYSTEM.md` and `docs/03_MOTION_SPEC.md`
3. `docs/06_VIEWER_SITE_SPEC.md` (the build task)
4. `data/kiko-states.json`, `data/kiko-geometry.json`, `data/kiko-tokens.json`, `data/tips.json`

## Golden rules
- **`data/kiko-states.json` is the single source of truth.** Never hard-code timings, easings, eye sets, or glyphs in components. Read them from the JSON. If a value needs to change, change the JSON.
- **Write the animation runtime yourself** (a small keyframe/tween evaluator in TypeScript) instead of using GSAP, Framer Motion, or CSS keyframes for character motion. It must interpret the JSON exactly the way the Unity runtime will (see "Runtime semantics" in `docs/03_MOTION_SPEC.md`). Keep it in one file (`src/runtime/kikoRuntime.ts`) with no DOM code so it can be translated to C# line by line.
- **Use Kiko's real vectors** from `data/kiko-geometry.json`. Do not redraw or restyle the character.
- **Placeholder art:** eye sets and glyphs that do not exist as files yet are drawn procedurally from the definitions in `kiko-states.json` (`eyeSets`, `glyphs`). When a matching file exists in `assets/svg/`, use the file instead.
- **No em dashes** in any UI copy, tips, or docs. Use commas, periods, or colons.
- Keep the look on-brand: soft top-lit gradients, frosted glass UI, lavender glow, rounded type. Values are in `data/kiko-tokens.json`.
- Ask before adding a new state, renaming a state id, or changing the JSON schema. The Unity teammate depends on these.

## Commands (once the site exists)
- `npm run dev` to run the viewer locally
- `npm run build` to build for sharing
- `npm run typecheck`

## Definition of done for any change
- Typecheck passes.
- Every state in `kiko-states.json` plays in the viewer without errors.
- Changed motion was checked visually in the viewer against `docs/03_MOTION_SPEC.md`.
