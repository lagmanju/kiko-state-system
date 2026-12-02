# 01 Project Brief

## The project
**AR Cooking 101** (UMich SI 559, Fall 2026). Hands-free AR cooking guidance on **Meta Quest 3** (passthrough mixed reality). The angle: take recipes people already find on social media (Instagram Reels, TikTok) and turn them into step-by-step guidance anchored in your real kitchen.

## Kiko
Kiko is the chef helper mascot: a round navy blob with bunny ears, two oval eyes, and a puffy chef hat. Kiko:
1. **Floats** beside the user in AR, small and calm, **ready to be activated**.
2. **Activates** with a cute pop-in when the user pinches, pokes, or looks at Kiko.
3. **Idles** with life: gentle bob, sway, random blinks.
4. **Gives a tip for each recipe step** in a frosted-glass text bubble.
5. **Reacts** to what is happening: thinking while loading, pointing at the onion, warning near the knife or heat, cheering when a step is done.

## Inspiration
- **Duolingo's Duo:** bouncy, expressive, squash and stretch, personality in every move.
- **OpenAI's Dots / agent mascots:** simple shapes, state communicated with minimal marks.
- **The cloud character reference** (`references/`): one simple body, many states shown with eyes plus a floating punctuation glyph ( … ! ? ), a state carousel viewer, and color customization.
- **Apple visionOS and Meta Horizon OS guidelines:** glass materials, calm motion, content that respects the user's space and hands.

## Principles
1. **Helpful first, cute second.** Kiko never blocks the user's hands, the cutting board, or the stove.
2. **Readable at a glance.** Each state is identifiable from eyes plus glyph in under half a second. Each glyph means exactly one thing.
3. **Calm by default, expressive at moments.** Idle motion is subtle. Big motion is saved for activation, step done, and celebrate.
4. **One source of truth.** The state data file drives the viewer site and the Unity build, so what the team approves is what ships.
5. **Flat 2D layered character in 3D space.** Kiko is a set of layered sprites on a card that always faces the user (a billboard). No 3D model unless the team later needs to walk around Kiko.

## Deliverables
| # | Deliverable | Owner | Tool |
|---|---|---|---|
| 1 | Layered Kiko art + new eye sets + glyphs | Justin | Figma |
| 2 | State system data (`data/kiko-states.json`) | Justin + team review | This folder |
| 3 | State viewer site | Justin | Claude Code |
| 4 | Tips content (`data/tips.json`) | Team | This folder |
| 5 | Unity implementation | Teammate | Unity + Codex |

## Key Figma sources
See `references/REFERENCES.md` for links and node IDs.
