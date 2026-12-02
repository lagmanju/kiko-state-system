# Kiko State System

Everything needed to (1) build a **Kiko state viewer site** with Claude Code and (2) hand Kiko off to the **Unity** build (implemented with Codex).

Kiko is the chef helper mascot for our AR cooking project (AR Cooking 101, SI 559). In the headset, Kiko floats beside the user, waits to be activated, idles with small animations, and delivers a tip for each recipe step in a text bubble. Expressions come mostly from the eyes plus a floating punctuation glyph ( … ! ? ✓ ).

## Folder map

| Path | What it is |
|---|---|
| `CLAUDE.md` | Instructions Claude Code reads automatically in this folder. Start here. |
| `docs/01_PROJECT_BRIEF.md` | The experience, goals, and principles. |
| `docs/02_STATE_SYSTEM.md` | Every Kiko state: when it happens, eyes, body, glyph, transitions. |
| `docs/03_MOTION_SPEC.md` | Exact timing, easing, keyframes, follow-through rules. |
| `docs/04_GLYPH_SYSTEM.md` | The punctuation system ( … ! ? ✓ ✦ z ) and its motion. |
| `docs/05_ART_EXPORT_CHECKLIST.md` | What to export from Figma, names, sizes, pivots. |
| `docs/06_VIEWER_SITE_SPEC.md` | The state viewer website: features, tech, acceptance criteria. |
| `docs/07_TIP_BUBBLE_SPEC.md` | The tip text bubble: layout, type, behavior. |
| `docs/08_AR_PLACEMENT_AND_INTERACTION.md` | Where Kiko floats in AR, follow behavior, activation. |
| `data/kiko-states.json` | **Single source of truth** for states and motion. The site and Unity both read it. |
| `data/kiko-geometry.json` | Kiko's vector paths, part positions, pivots, gradients. |
| `data/kiko-tokens.json` | Colors, type, radii, glow. |
| `data/tips.json` | Draft tip per recipe step (from our storyboard). |
| `assets/svg/` | Current Kiko part SVGs (body, hat band, hat crown, eye). New eye sets and glyphs go here. |
| `UNITY_HANDOFF.md` | **Start here for the Unity port.** Reading order, TS to C# mapping, judgement calls, art status. |
| `handoff/unity/AGENTS.md` | Brief for Codex in the Unity repo. Copy it to the Unity project root. |
| `references/` | Reference video, screenshots, and Figma links. |

## How to use with Claude Code

```bash
cd ~/Documents/kiko-state-system
claude
```

Then try:

1. `Read CLAUDE.md and everything in docs/ and data/. Summarize the plan and list any open questions before writing code.`
2. `Build the viewer site described in docs/06_VIEWER_SITE_SPEC.md. Start with phase 1.`
3. `Play every state in the viewer and compare against docs/03_MOTION_SPEC.md. Fix anything that does not match.`

## Status

- Kiko master vector: done (Figma).
- App icons, intro animation, AR tip scene: done (Figma).
- Remotion intro (motion reference in code): done, `~/Documents/kiko-motion/src/KikoIntro.tsx`.
- State list, motion values, tips: **draft v0.1**, needs team review.
- New eye sets and glyph art: **to draw** (placeholders are defined in data so the viewer works before art exists).
- Viewer site: built and live at https://kiko-state-system.vercel.app.
- Unity build: **to build** by teammate with Codex.
