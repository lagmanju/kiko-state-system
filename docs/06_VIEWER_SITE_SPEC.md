# 06 Viewer Site Spec

A small website that plays every Kiko state, lets the team review and tune them, and doubles as the living spec for the Unity build. Modeled on the cloud character reference (state carousel with progress bars, color change, chat view), adapted for AR cooking.

## Who uses it
- **Team (design review):** "Does Careful read as a warning? Is idle too busy?"
- **Justin (tuning):** adjust timings and see them instantly, then save to the JSON.
- **Unity teammate (implementation):** watch the exact intended motion, read exact values, compare their build.

## Tech
- **Vite + React + TypeScript.** No backend.
- **Rendering:** inline SVG using `data/kiko-geometry.json` paths and gradients.
- **Animation:** a custom runtime in `src/runtime/kikoRuntime.ts` that reads `data/kiko-states.json` and implements the "Runtime semantics" in `03_MOTION_SPEC.md`. Pure TypeScript, no DOM, no animation libraries, so it can be ported to C# line by line. A `requestAnimationFrame` loop calls `runtime.update(dt)` and React renders the returned pose.
- **Data:** import JSON from `data/` (copy into `src/data/` or configure Vite to read `../data`). Never duplicate values in components.
- **Fonts:** Nunito (Google Fonts) to match the Unity build.

### Suggested structure
```
src/
  runtime/
    kikoRuntime.ts      // state machine, tracks, loops, blinks, transitions
    easing.ts           // cubic bezier + spring
    types.ts            // types for kiko-states.json
  render/
    KikoSvg.tsx         // draws Kiko from a Pose
    Glyph.tsx           // procedural placeholders + SVG files when present
    Eyes.tsx            // eye sets (procedural placeholders + files)
    TipBubble.tsx
  ui/
    StateCarousel.tsx
    ControlsBar.tsx
    SpecPanel.tsx
    FlowPlayer.tsx
    TransitionTester.tsx
  App.tsx
```

### Pose (what the runtime returns each frame)
```ts
type Pose = {
  body: { x: number; y: number; rot: number; sx: number; sy: number; opacity: number; scale: number };
  hat: { y: number; rot: number };
  eyeL: { set: string; x: number; y: number; sx: number; sy: number };
  eyeR: { set: string; x: number; y: number; sx: number; sy: number };
  shadow: { sx: number; opacity: number };
  glow: { opacity: number };
  glyph: { id: string | null; t: number; opacity: number }; // t = time since glyph entered
  bubble: { open: boolean; t: number; variant?: string };
};
```
Distances in the Pose are in Kiko-height units. The renderer converts to pixels.

## Layout (desktop first, works on a laptop screen and an iPad)
```
+---------------------------------------------------------------+
|  [ States | Flow | Spec ]                     (segmented tabs) |
|                                                                |
|                     glyph                                      |
|              (  Kiko on stage  )      [ tip bubble ]          |
|                    shadow                                      |
|                                                                |
|  Dormant   Wake up   Idle   Listening   Thinking   Tip   ...  |
|  ======    ======    ===-   ---------   --------   ---        |
|                                                                |
|  [bg: Dark | Light | Kitchen]  [speed 1.0x]  [||]  [loop]     |
+---------------------------------------------------------------+
```

## Features

### Phase 1 (must have)
1. **States tab:** Kiko on a stage, a horizontal carousel of state labels under it, each with a progress bar. Auto-advance through all states using each state's `previewSeconds`. The active label is bright, neighbors fade (like the reference). Click a label to jump. Arrow keys move, space pauses.
2. **Accurate playback** of every state from `kiko-states.json`: tracks, loops, blinks, eye sets, glyph, bubble.
3. **Background toggle:** Dark (`#0B0B0F`), Light (`#F4F5FB`), and **Kitchen** (a passthrough-style photo or the vector kitchen from the Figma AR scene) so Kiko is judged in context.
4. **Speed control:** 0.25x, 0.5x, 1x, 2x. **Pause** and **step frame** (period/comma keys).
5. **Loop current state** toggle (stop auto-advance).
6. **Tip bubble preview:** in states with a bubble, show the bubble with the first matching tip from `tips.json`, or editable sample text.
7. **Placeholder art:** procedural eye sets and glyphs from the JSON definitions, replaced by files in `assets/svg/` when they exist (match by file name).

### Phase 2 (should have)
8. **Flow tab:** plays the recipe from `tips.json` as Kiko would in the headset: each step's state, tip, chip, target hint, and a **Done** button that triggers `stepDone` and moves to the next step. Ends with `celebrate`. Includes an **Activate** button starting from `dormant`.
9. **Transition tester:** choose a "from" and "to" state and play the transition repeatedly. Most jank lives here.
10. **Spec tab / panel:** for the current state, show type, trigger, eyes, glyph, bubble, loop values, and a table of track keyframes. **Copy JSON** button for that state.
11. **Interrupt test:** a "Hazard!" button that forces `careful` from any state (tests the safety override).

### Phase 3 (nice to have)
12. **Live tuning:** sliders for loop amp/period and key times. **Export JSON** downloads an updated `kiko-states.json`. (No silent saving; the human replaces the file.)
13. **Color swap** (like "Change colour" in the reference) to test brand variants (navy, periwinkle on dark, etc.). Body gradient only.
14. **AR mock:** Kiko small in the corner of a kitchen photo with the step pill and bubble, at real proportions.
15. **Share build:** `npm run build` and deploy (Vercel, Netlify, or GitHub Pages) so the team and the Unity teammate can open a link.

## Visual style of the site
- Dark UI by default like the reference: background `#0B0B0F`, controls in frosted dark glass (`rgba(255,255,255,0.06)`, 1 px white 10% border), labels white at 40% inactive and 100% active.
- Stage centered with lots of breathing room. Kiko ~40% of the viewport height.
- Nunito for everything. No em dashes in any copy.

## Acceptance criteria
- [ ] All 12 states (11 + dismiss) play with no console errors.
- [ ] `activate` matches the approved Figma intro side by side (pop, hat lag, eyes open late).
- [ ] Changing a number in `kiko-states.json` changes the motion on reload with no code changes.
- [ ] Blinks are random, never during closed eye sets.
- [ ] Glyphs never overlap (exit before enter).
- [ ] Careful interrupts any state except dismiss.
- [ ] Runs at 60 fps on a MacBook in Chrome and Safari.
- [ ] `kikoRuntime.ts` has no imports from React or the DOM.
