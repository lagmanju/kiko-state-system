# 05 Art Export Checklist (Figma)

Goal: layered Kiko art that stacks perfectly in the viewer and in Unity, plus new eye sets and glyphs.

## Setup in Figma
1. In the Kiko VRAR file, duplicate the master vector frame (node 40:2, 2048 x 2048) to a new page called **Kiko Export**.
2. Keep every part at its **exact position on the 2048 canvas**. Positions and pivots in `data/kiko-geometry.json` assume this.
3. Apply the final **gradients** (from the app icons) to each part, or keep flat colors and let code apply gradients. Decide once and note it here: **[ ] gradients baked  [ ] flat colors**. Recommended for Unity: **baked**.

## Parts to export
Export each as **SVG** (viewer) and **PNG @1x of the 2048 canvas** (Unity). At 1x, the body is ~886 px wide, which is plenty for an 18 cm character in AR. Use **trimmed** PNGs plus the positions table below, or full-canvas PNGs (easier stacking, more memory). Recommended: **trimmed**.

| File name | Part | Status |
|---|---|---|
| `kiko_body.png/.svg` | Body (no ears if split) | [ ] |
| `kiko_ear_left.png/.svg` | Left ear (optional split) | [ ] |
| `kiko_ear_right.png/.svg` | Right ear (optional split) | [ ] |
| `kiko_hat_band.png/.svg` | Hat band | [ ] |
| `kiko_hat_crown.png/.svg` | Hat crown | [ ] |
| `kiko_shadow.png` | Soft blurred ellipse, navy 22% | [ ] |
| `kiko_glow.png` | Soft lavender radial glow | [ ] |
| `kiko_full.png` | Flattened Kiko, for icons and previews | [ ] |

### Eye sets (one file per eye shape; the same art is used for both eyes)
| File | Eye set | Notes | Status |
|---|---|---|---|
| `kiko_eye_open` | `open` | Current oval | done (assets/svg/eye.svg) |
| `kiko_eye_sleepy` | `sleepy` | Closed, curve opens upward (‿), rounded stroke | [ ] |
| `kiko_eye_happy` | `happy` | Closed, curve opens downward (^), rounded stroke | [ ] |
| `kiko_eye_wide` | `wide` | Optional: slightly rounder oval (otherwise code scales `open`) | [ ] |
| `kiko_eye_small` | `uneven` right eye | Optional: smaller/squinted oval (otherwise code scales `open`) | [ ] |
| `kiko_eye_blink` | `blink` | Optional: a thin closed line (otherwise code squashes `open`) | [ ] |

### Glyphs
See `04_GLYPH_SYSTEM.md` for the list. Export to `glyphs/` with the `glyph_` prefix.

## Why split the ears (recommended)
The ears are currently part of the body silhouette. As separate layers they can:
- droop in `unsure` and `dormant`
- perk up in `careful` and `listening`
- flop with follow-through on landings (like the hat)

If you split them, give each ear a pivot at its base and add it to `kiko-geometry.json`.

## Pivots (write these down if anything moves)
| Part | Pivot | Canvas coords |
|---|---|---|
| Body | bottom center | (1146.8, 1496.7) |
| Hat (band + crown) | bottom center of hat | (884.3, 1095.9) |
| Eye L | center | (868.8, 1236.6) |
| Eye R | center | (1012.8, 1270.6) |
| Glyph anchor | top-right of hat | (1300, 620) |
| Shadow | center | (1110, 1520) |

## Naming and delivery
- Lowercase, underscores, no spaces: `kiko_<part>_<variant>`.
- Put SVGs in `assets/svg/` (viewer) and PNGs in `assets/png/` (Unity).
- Same file names in both, so code can swap between them.

## Quality checks
- [ ] Every PNG has a transparent background, no stray pixels.
- [ ] Parts restack exactly into the master vector (compare with `kiko_full.png`).
- [ ] Edges stay clean on the dark background (no white fringe). Export with transparency, not a white matte.
- [ ] Eyes and glyphs read at 10% size (simulate distance).
