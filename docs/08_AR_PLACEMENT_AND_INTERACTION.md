# 08 AR Placement and Interaction (Meta Quest 3)

## Size
- Kiko is about **18 cm tall** (`defaults.kikoHeightMetersInAR`). Tune in headset: big enough to read the eyes at arm's length, small enough to never feel in the way.

## Where Kiko floats
- **Default spot:** to the user's **left** (or the side opposite their dominant hand), about **0.6 m** away, **15 to 25 cm below eye level**, about 30 degrees off the center of view.
- **Never** in front of the user's hands, the cutting board, the stove, or the current target object. If the default spot overlaps a target, slide Kiko further out.
- **Above the counter** feel: when a counter surface is known (MR Utility Kit), keep Kiko floating ~15 cm above it and cast the soft shadow on it.

## Follow behavior ("lazy follow")
- Kiko stays put while the user looks around a little. When Kiko leaves a comfortable cone (about 35 degrees from view center) or the user walks more than ~0.5 m, Kiko glides back to the default spot over ~0.8 s with ease-in-out.
- Kiko always **faces the user** (billboard, rotate around the vertical axis only so it doesn't tilt weirdly).
- Movement in AR uses smooth damping, never snapping.

## Activation (dormant -> activate)
Support at least one, ideally all:
1. **Poke:** user touches Kiko with a fingertip (Meta Interaction SDK poke interactor).
2. **Pinch / ray select:** user points and pinches.
3. **Gaze dwell:** user looks at Kiko for 0.6 s (show a subtle glow ring filling during the dwell).
4. **Voice:** "Hey Kiko" (stretch goal).

## Other interactions
- **Next / Done:** a "Done" button on the bubble or a pinch gesture completes the step -> `stepDone` -> next `tip`.
- **Dismiss:** a small "x" on the bubble or a palm-down wave -> `dismiss` -> `dormant`.
- **Hazards:** the step data (`hazard` in `tips.json`) triggers `careful`. Later this could come from detecting a knife or heat zone.

## Targets (for `lookAt` and the cut guides)
- Targets come from `tips.json` (`target`: `pot`, `stove`, `cutting_board`, `pan`).
- v1 (class demo): the user places targets once with a pinch ("tap your cutting board"). Spatial anchors keep them in place.
- Later: MR Utility Kit scene labels or object detection via the Passthrough Camera API.
- Kiko leans and looks toward the target direction. Optional `arrow` glyph.

## Comfort and platform guidelines
- Keep motion near the user calm. Big moves (celebrate, spin) only when the user isn't holding a knife or hot pan (skip `celebrate` spin if a hazard step was just active).
- No flashing. Glow pulses stay slow (2 s or longer).
- Text stays large and high-contrast against passthrough.
- Respect hands: Kiko and the bubble must never occlude the user's hands.
