---
name: Kiko State Field Guide
description: A soft lavender studio where Kiko performs every state and the UI sits back.
colors:
  navy: "#2F3A8F"
  navy-deep: "#232B73"
  royal: "#4351C9"
  lavender: "#8F9BFF"
  lavender-light: "#B4BCFF"
  periwinkle: "#7E8BFF"
  hat-tint: "#CBD0FF"
  ink: "#1E2560"
  white: "#FFFFFF"
  warning: "#FF8A5B"
  success: "#5BD68A"
  bg-light: "#F4F5FB"
  bg-dark: "#0B0B0F"
typography:
  wordmark:
    fontFamily: "Sniglet, Nunito, system-ui, sans-serif"
    fontSize: "30px"
    fontWeight: 800
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Nunito, SF Pro Rounded, system-ui, sans-serif"
    fontSize: "22px"
    fontWeight: 900
  title:
    fontFamily: "Nunito, SF Pro Rounded, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 800
  body:
    fontFamily: "Nunito, SF Pro Rounded, system-ui, sans-serif"
    fontSize: "13.5px"
    fontWeight: 600
    lineHeight: 1.4
  label:
    fontFamily: "Nunito, SF Pro Rounded, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 800
    letterSpacing: "0.06em"
  tip-body:
    fontFamily: "Nunito, SF Pro Rounded, system-ui, sans-serif"
    fontSize: "34px"
    fontWeight: 700
    lineHeight: "42px"
  chip:
    fontFamily: "Nunito, SF Pro Rounded, system-ui, sans-serif"
    fontSize: "22px"
    fontWeight: 800
rounded:
  row: "16px"
  panel: "22px"
  stage: "28px"
  bubble: "36px"
  chip: "20px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "10px"
  md: "14px"
  lg: "20px"
  xl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.white}"
    rounded: "{rounded.pill}"
    padding: "8px 14px"
  button-primary-hover:
    backgroundColor: "{colors.royal}"
  button-quiet:
    backgroundColor: "rgba(30, 37, 96, 0.06)"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "8px 14px"
  button-warn:
    backgroundColor: "rgba(255, 138, 91, 0.16)"
    textColor: "#B8461C"
    rounded: "{rounded.pill}"
    padding: "8px 14px"
  button-warn-on:
    backgroundColor: "{colors.warning}"
    textColor: "{colors.white}"
  segmented-on:
    backgroundColor: "{colors.white}"
    textColor: "{colors.navy}"
    rounded: "{rounded.pill}"
    padding: "7px 16px"
  index-row-active:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.row}"
    padding: "9px 12px"
  tip-chip:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.white}"
    typography: "{typography.chip}"
    rounded: "{rounded.chip}"
---

# Design System: Kiko State Field Guide

## Overview

**Creative North Star: "The Lavender Studio"**

The site is a soft, top-lit stage where Kiko performs, and everything else is studio lighting. The stage holds the only real depth, colour and motion. The index, controls, motion score and spec panel sit back on a pale lavender-white page, in round heavy type and quiet fills, so the eye always lands on Kiko first.

The density suits a working tool: a three-column layout (index, stage, spec), small labels, and exact values shown everywhere. The softness comes from the brand, not from looseness: rounded Nunito, pill controls, lavender glow and frosted glass. The UI is mostly flat. Depth belongs to the stage and the tip bubble, because those are what ship to the headset.

The cloud character reference video inspired the viewer, but this site must stay clearly distinct from it. Do not copy its layout, carousel treatment or chrome.

**Key Characteristics:**
- Kiko on a lit stage is the hero. The UI recedes around it.
- Everything is rounded: Nunito at weights 600 to 900, pill controls, 16 to 36 px corners.
- A cool lavender and navy palette, with warm orange reserved for hazard only.
- Flat UI surfaces. Glass and glow belong to the stage world.
- Exact numbers are shown openly (times, keys, easings), set in a small mono face.

## Colors

The palette is cool and calm: navy and lavender on a near-white page, with one warm colour that means danger.

### Primary
- **Kiko Navy** (#2F3A8F): Kiko's body colour. Used for primary buttons, the wordmark, spec headings and the active segmented tab text.
- **Royal Blue** (#4351C9): the hover state of the primary button.
- **Deep Navy** (#232B73): body gradient shadow tone in the character art.

### Secondary
- **Soft Lavender** (#8F9BFF): the glow around Kiko, glyph outlines, question and progress chips, and score mark rules.
- **Periwinkle** (#7E8BFF): curves in the motion score, glyph characters in the index, the outlined state number, and focus rings.
- **Light Lavender** (#B4BCFF) and **Hat Tint** (#CBD0FF): highlight and hat shading in the character art.

### Tertiary
- **Hazard Orange** (#FF8A5B): the careful state, the Hazard button, warning chips and the playhead.
- **Done Green** (#5BD68A): success chips only.

### Neutral
- **Studio Ink** (#1E2560): all body text. Muted text is the same ink at 50% opacity, and divider lines at 10%.
- **Studio Paper** (#F4F5FB): the page background.
- **White** (#FFFFFF): active rows, the selected segment, score cards, the hat.
- **Night** (#0B0B0F): the night stage background only.
- **Lavender Stage** (radial gradient #FFFFFF, then #EEF0FF, then #D6DBFF, centred at 50% 38%): the default stage, lit from above.

### Named Rules
**The One Warm Colour Rule.** Orange means hazard and nothing else. Never use it for decoration, emphasis or brand accents.

**The Tokens Are the Brand Rule.** Every colour comes from `data/kiko-tokens.json`, exposed as CSS variables (`--navy`, `--lavender` and so on). Never hard-code a new hex in a component.

## Typography

**Wordmark Font:** Sniglet 800, used only for "Kiko" in the header. Its puffy letters echo Kiko's blob shape.
**Font:** Nunito (fallbacks: SF Pro Rounded, system-ui, sans-serif), at weights 500 to 900, loaded from Google Fonts.
**Mono:** ui-monospace, SF Mono, Menlo, used for value and track names.

**Character:** one rounded family carries everything. Heavy weights read as friendly instead of loud, and the mono face marks exact data.

### Hierarchy
- **Wordmark** (Sniglet 800, 30px, -0.02em): "Kiko" in the header only.
- **Headline** (900, 22px): the state name in the spec panel.
- **Title** (800, 15px): state and step names in the index.
- **Body** (600, 13.5px, 1.4): spec values and descriptions.
- **Label** (800, 11px, 0.06em, uppercase): spec field names and type tags.
- **Tip Body** (700, 34px with 42px line height, at a 1080px reference): the text inside Kiko's bubble. It scales with the stage using container units, so it matches the headset.
- **Stage Number** (900, 44px, transparent fill with a 1.5px periwinkle outline): the state number on the stage caption.

### Named Rules
**The Reference Height Rule.** Anything drawn on the stage is sized in pixels at a 1080px tall reference and converted with `cqh` units. Never size stage content in page pixels.

## Layout

- **Grid:** desktop is a three-column grid: 250px index, a flexible centre, and a 280px spec panel, with a 20px gap and a 1480px maximum width.
- **1180px and below:** the spec panel drops below the content at full width.
- **760px and below:** the layout is a single column, and the index becomes a horizontal scroller.
- **Stage:** the stage keeps the Figma frame's 2000:1260 aspect ratio and caps its height at 58vh.
- **Spacing:** steps of 4, 10, 14, 20 and 24px.

## Elevation & Depth

The UI is mostly flat. Depth is reserved for the stage world, the parts that ship to Quest:
- the frosted tip bubble (`blur(24px)`, white at 60%, a 2px white stroke, shadow `0 18px 40px rgba(30,37,96,0.18)`);
- Kiko's lavender glow and blurred floor shadow;
- the floating background picker on the stage.

Page panels (index, controls, score, spec) should sit flat on the page, separated by fill and spacing rather than shadow.

### Shadow Vocabulary
- **Bubble lift** (`box-shadow: 0 18px 40px rgba(30, 37, 96, 0.18)`): the tip bubble only.
- **Selected lift** (`box-shadow: 0 2px 8px rgba(30, 37, 96, 0.12)`): the selected segment inside a segmented control, to show which one is pressed.

### Named Rules
**The Stage Owns Depth Rule.** Glass, glow and real shadows belong to Kiko's world. Page UI stays flat.

## Shapes

Everything is rounded, with no sharp corners anywhere:
- **Pills** (999px): buttons, segmented controls and chips.
- **Rows:** 16px.
- **Panels:** 22px.
- **Stage:** 28px.
- **Bubble:** 36px.
- **Bubble tail:** a rotated square with one 6px rounded corner.

Kiko's own silhouette comes from `data/kiko-geometry.json` and is never redrawn.

## Components

### Buttons
Round and quiet: they sit back so Kiko leads.
- **Shape:** pill (999px). Text is 13px at weight 800, with 8px 14px padding.
- **Primary:** navy fill with white text. Hover turns it Royal Blue. Used for one forward action at a time (Activate Kiko, Done, next step).
- **Quiet:** ink at 6% opacity, rising to 10% on hover. The default for every other control.
- **Warn:** an orange tint (16%) with burnt orange text (#B8461C). It becomes solid Hazard Orange with white text when on. It sits at the far right of the controls bar.
- **Focus:** a 2px periwinkle outline offset by 2px.
- **Disabled:** 40% opacity.

### Segmented controls
A track of ink at 6% opacity with 4px padding. The selected segment turns white with navy text and the Selected lift shadow. Used for tabs, backgrounds and speed.

### State index rows
- **Layout:** a numbered list. Each row shows the number, name, glyph character, a type tag, and the trigger when active.
- **Progress fill:** while a state plays, the row fills from left to right with a lavender gradient (22% to 8%) driven by the `--p` variable.
- **Active:** white fill with ink text.

### Tip bubble (signature)
- **Surface:** frosted glass from `kiko-tokens.json` with a coloured chip on top. Chip colours by variant: tip in navy, warning in orange, question and progress in lavender, success in green.
- **Opening:** opens from its tail with a spring (scale 0.4 to 1).
- **Text:** types out at 45 characters per second, then drifts gently.
- **Position:** anchored at the geometry's `bubbleTail` point, clear of the glyph.

### Motion score (signature)
- **Surface:** a white card with one lane per track and loop channel. Mono labels on the left, with periwinkle curves.
- **Marks:** keyframe ticks in navy, plus stacked marks (glyph enters, bubble opens) on a lavender rule.
- **Playhead:** an orange line.

## Do's and Don'ts

### Do:
- **Do** read every colour, radius, glass and type value from `data/kiko-tokens.json`.
- **Do** keep Kiko as the brightest, most saturated thing on screen.
- **Do** use Nunito at weight 600 or more for all UI text, and mono only for values and track names.
- **Do** keep stage content in 1080px reference units converted with `cqh`.
- **Do** keep one primary (navy) button visible at a time.

### Don't:
- **Don't** use orange for anything except hazard, warnings and the playhead.
- **Don't** add shadows or glass to page panels: the stage owns depth.
- **Don't** redraw or restyle Kiko. Use `kiko-geometry.json`.
- **Don't** echo the cloud character reference video's layout or chrome.
- **Don't** use em dashes in any UI copy.
