# References

## Figma
| What | Link |
|---|---|
| Kiko master vector (2048 canvas) | https://www.figma.com/design/VgBpOB1ZQusPfA7BrTcZ7q/Kiko-VRAR?node-id=40-2 |
| Kiko app icons (Light, Dark, Color) | https://www.figma.com/design/VgBpOB1ZQusPfA7BrTcZ7q/Kiko-VRAR?node-id=41-23 |
| Chef intro animation (approved motion for `activate`) | https://www.figma.com/design/niL1WvN2lGcynvUNysCimy/SI-559-Cooking-Character?node-id=16-3 |
| AR tip scene: chop the onion (bubble, glass UI, cut guides, ghost knife) | https://www.figma.com/design/niL1WvN2lGcynvUNysCimy/SI-559-Cooking-Character?node-id=77-3 |
| Storyboard stickies (16 steps, source of `tips.json`) | https://www.figma.com/design/niL1WvN2lGcynvUNysCimy/SI-559-Cooking-Character?node-id=75-34 |
| Original "UI Example" sketch | https://www.figma.com/design/niL1WvN2lGcynvUNysCimy/SI-559-Cooking-Character?node-id=76-49 |
| Visual references board (AR inspiration) | https://www.figma.com/design/niL1WvN2lGcynvUNysCimy/SI-559-Cooking-Character?node-id=76-51 |

## Code
- Remotion intro (motion in code, same values as Figma): `~/Documents/kiko-motion/src/KikoIntro.tsx`

## Character state reference (cloud mascot)
- `cloud-states-reference.mp4`: the full 36 s video (from X, @varksed).
- `cloud-states-contact-sheet.png`: frames every ~0.67 s.
- `cloud-waiting-ellipsis.png`, `cloud-blocked-exclaim.png`, `cloud-thinking-question.png`, `cloud-done-happy.png`: key states.
- `phone-notification-peek.png`: the same mascot peeking beside a phone notification (UI companion placement idea).

What to take from it:
- One simple body, many states. Eyes do most of the work: open dots, closed down arcs, happy up arcs, darting eyes.
- A floating punctuation glyph top-right: … waiting, ! blocked/surprised, ? thinking/unsure.
- Body squash, stretch, spin, and wobble sell emotion.
- Viewer UI: segmented tabs (Customization / Chat), state carousel with auto-advancing progress bars, "Change colour" and pause controls.

State list in the video, in order: Surprised, Celebrating, Stretch, Spin, Idle, Working, Waiting, Blocked, Thinking, Done, Listening, Searching, Responding, Understanding, Happy, Excited, Empathetic, Unsure, Surprised.

## Style inspiration
Duolingo Duo (bouncy personality), OpenAI Dots (minimal marks for state), Apple visionOS and Meta Horizon OS (glass materials, calm spatial UI).
