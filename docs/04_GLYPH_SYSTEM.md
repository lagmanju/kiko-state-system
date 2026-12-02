# 04 Glyph System (punctuation)

Inspired by the cloud character reference: a small mark floating top-right of the character tells you its state instantly. Kiko uses the same idea.

## Rules
1. **One glyph = one meaning.** Never reuse a glyph for something else. Users learn the language in minutes.
2. **One glyph at a time.** The old glyph exits (0.15 s) before the new one enters. Exception: `sparkle` bursts can have up to 4.
3. **Same anchor every time:** top-right of the hat (`anchors.glyph` in `kiko-geometry.json`). The glyph follows Kiko's position and bob, but **not** squash and stretch.
4. **Style:** white fill (`#FFFFFF`), soft lavender outline/glow (`#8F9BFF`), rounded ends, same visual weight as Kiko's eyes. Readable on dark, light, and kitchen passthrough backgrounds.
5. **Size:** about 12% of Kiko's height (exclaim and question ~0.11, dots 0.035 each).
6. **Glyphs are separate art layers**, never baked into Kiko, so Unity can pair any glyph with any expression.

## Glyph table

| id | Mark | Meaning | Used in | Motion |
|---|---|---|---|---|
| `ellipsis` | … | Working on it | `thinking` | Three dots bounce up 0.02 in sequence, 0.12 s stagger, 1.2 s cycle |
| `exclaim` | ! | Pay attention, careful | `careful` | Pops in (scale 0 -> 1.3 -> 1 over 0.24 s), shakes ±8 deg 3 times in 0.3 s, then slow pulse (1.06 every 0.9 s) |
| `question` | ? | I need you, unsure | `unsure` | Wobbles ±8 deg every 1.2 s with a tiny bob |
| `check` | ✓ | Done | `stepDone` | Stroke draws on over 0.35 s, holds 1 s, fades 0.25 s |
| `sparkle` | ✦ | Magic moment | `activate`, `celebrate` | Twinkle: scale 0 -> 1.3 -> 0 over 0.55 s while rotating 90 deg. Bursts of up to 4 around Kiko |
| `zzz` | z z z | Sleeping | `dormant` | Three small z's drift up 0.08 and fade, staggered 0.8 s, 2.4 s cycle |
| `listen` | ))) | Listening (optional) | `listening` | Arcs pulse outward, 0.15 s stagger, 1 s cycle |
| `arrow` | → | Look here (optional) | `lookAt` | Points toward the target, nudges 0.015 every 0.8 s |

## Art needed
Draw each glyph in Figma on its own frame, centered, white with the lavender outline. Export as SVG (for the viewer) and PNG (for Unity). For animated glyphs, export parts separately:
- `glyph_ellipsis_dot.svg` (one dot; code places three)
- `glyph_exclaim_bar.svg` + `glyph_exclaim_dot.svg` (or one combined file)
- `glyph_question.svg`
- `glyph_check.svg` (as a **stroke**, not outlined, so it can draw on in the viewer; in Unity use a fill-amount or mask reveal)
- `glyph_sparkle.svg`
- `glyph_z.svg`
- `glyph_listen_arc.svg` (one arc; code scales three)
- `glyph_arrow.svg`
