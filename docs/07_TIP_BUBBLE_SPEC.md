# 07 Tip Bubble Spec

The frosted-glass text bubble Kiko uses to give tips. Matches the Figma AR tip scene (SI-559 Cooking Character file, frame "AR Tip, Chop the onion", node 77:3).

## Anatomy
```
  ( ✦ Tip! )                      <- chip
  Follow the glowing lines
  to chop your onion!             <- body text (max 2 lines, 3 allowed)
                  [ Got it ]      <- optional action
 \/                               <- tail, points toward Kiko (bubbleTail anchor)
```

## Layout
| Property | Value |
|---|---|
| Position | Up and to the right of Kiko, tail pointing at `anchors.bubbleTail`. Flip to the left if Kiko is on the right side of the view. |
| Max width | 520 px at 1080 reference (about 22 cm wide at 0.6 m in AR) |
| Padding | 26 top, 40 right, 30 bottom, 34 left |
| Corner radius | 36 |
| Fill | white 60% + background blur 24 (frosted glass) |
| Stroke | white 95%, 2 px |
| Shadow | 0 18 40, ink `#1E2560` at 18% |
| Chip | navy `#2F3A8F` fill, white text, radius 20, padding 6 x 18 |
| Body text | Nunito Bold 34/42, ink `#1E2560` |
| Gap chip to text | 10 |

## Variants
| Variant | Chip | Chip color | Used in |
|---|---|---|---|
| `tip` (default) | ✦ Tip / ✦ Step N | navy | `tip`, `lookAt` |
| `warning` | ! Careful | warm `#FF8A5B` | `careful` |
| `question` | ? Check | lavender `#8F9BFF` | `unsure` |
| `progress` | … Scanning / … 5:00 | lavender | `thinking` (only if text is needed) |
| `success` | ✓ Done | green `#5BD68A` | optional for `stepDone` |

## Behavior
- **Open:** springs out from the tail point: scale 0.4 -> 1 with spring (stiffness 160, damping 11), translate from (-90, +70) px toward rest, opacity 0 -> 1 in 0.17 s. Starts at `bubbleOpenAt` (0.15 s into `tip`).
- **Text reveal:** typewriter at 45 characters per second, or instant (decide in review; typewriter is cuter, instant is more accessible). Chip appears with the bubble.
- **Text change** (next step while open): body text cross-fades over 0.2 s with a 4 px upward slide; bubble resizes smoothly over 0.25 s.
- **Idle:** gentle float, 5 px every 2.6 s, slightly out of phase with Kiko.
- **Close:** scale to 0.8 and fade over 0.18 s toward the tail.
- **Auto-hide:** never auto-hide a tip while its step is active. Users look away while cooking.
- **Max length:** about 90 characters. If longer, split into two tips or add a "More" affordance.
- **Accessibility:** high contrast (ink on white glass), no thin weights, no em dashes in copy, readable without color.

## In Unity
World-space Canvas (or UI Toolkit world-space panel) with TextMeshPro, Nunito Bold SDF font asset, a 9-sliced rounded-rect sprite for the glass (blur is expensive on Quest; use a pre-blurred or simple translucent fill instead of a live blur), and the tail as a separate sprite.
