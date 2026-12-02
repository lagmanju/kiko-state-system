# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **The AR Cooking 101 team (UMich SI 559, Fall 2026)** reviews Kiko's states, asking questions like "does Careful read as a warning?" and "is idle too busy?".
- **Justin** tunes timings and motion and checks the result against the spec.
- **The Unity teammate** watches the intended motion, reads exact values, and compares them to the Quest 3 build.
- **Portfolio visitors** see the site publicly as a showcase of Kiko's state and motion system. They have no context on the class or the AR app.

## Product Purpose
The Kiko State Field Guide plays every state of Kiko, the chef helper mascot in AR Cooking 101 (hands-free AR cooking guidance on Meta Quest 3). It is also the living spec for the Unity port. The site succeeds when:
- every state reads at a glance;
- the team can approve motion here;
- the Unity build matches what the viewer shows.

## Positioning
The viewer runs on the same data file and runtime semantics as the shipping Unity build. `data/kiko-states.json` drives both, and `src/runtime/kikoRuntime.ts` is written to be ported to C# line by line. What the team approves here is what ships. It is not a mockup of the motion.

## Operating Context
- **States tab:** steps through all states with a motion score (curves per track), a spec panel, speed and frame-stepping controls, backgrounds, and a Hazard override.
- **Recipe run tab:** acts out a recipe step by step (activate, tip, step done, careful), driven by `runtime.request()` the way the headset would drive it.
- **Hosting:** deployed publicly on Vercel at kiko-state-system.vercel.app.

## Capabilities and Constraints
- **Stack:** Vite, React and TypeScript, with no backend.
- **Motion:** a hand-written runtime with no animation libraries and no DOM code.
- **Sources of truth:** `data/kiko-states.json` for all timings, easings, eye sets and glyphs. Never hard-code these in components.
- **Character art:** Kiko is drawn from the real vectors in `data/kiko-geometry.json` and is never redrawn or restyled.
- **Placeholders:** eye sets and glyphs without art files are drawn procedurally. Files in `assets/svg/` replace them when present.
- **Team sign-off:** adding a state, renaming a state id, or changing the JSON schema needs team approval first, because the Unity teammate depends on them.
- **Not built yet:** the transition tester, live tuning with save to JSON, and colour customization.

## Brand Commitments
- **Name and character:** the name Kiko, and Kiko's look: a round navy blob with bunny ears, oval eyes and a puffy chef hat.
- **Tokens and type:** brand tokens live in `data/kiko-tokens.json`. Nunito is the typeface, to match the Unity build.
- **Copy:** no em dashes in any UI copy, tips or docs.
- **Inspiration:** the cloud character reference video inspired the viewer. Publicly, the site must stay clearly distinct from it and must not read as a copy.
- **Credit:** the public site credits the UMich SI 559 course and the team. Open: the team member names and the wording of the credit are not decided yet.

## Evidence on Hand
- **State, motion and glyph specs:** `docs/01` to `docs/08`.
- **Data:** state data, geometry, tokens and recipe tips in `data/`.
- **Art files:** layered art in `assets/svg/` (body, eye, hat band, hat crown).
- **Not available:** user testing results, metrics and testimonials. Do not invent them.
- **Draft content:** tips and motion values are drafts under team review.

## Product Principles
1. **Helpful first, cute second.** Kiko never blocks the user's hands or the work surface.
2. **Readable at a glance.** Each state is identifiable from its eyes plus glyph in under half a second, and each glyph means exactly one thing.
3. **Calm by default, expressive at moments.** Idle motion is subtle. Big motion is saved for activation, step done and celebrate.
4. **One source of truth.** The viewer shows exactly what the data says, so review here equals what ships.
5. **Truthful showcase.** The public view presents real system behaviour and credits the team, never a staged demo.

## Accessibility & Inclusion
The viewer supports keyboard control (arrows, space and period) and honours `prefers-reduced-motion` for UI transitions. Kiko's character motion is the subject of the site, so it plays regardless.
