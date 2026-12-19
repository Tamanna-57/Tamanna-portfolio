# Step 1.2 — Art-direction brief (frontend-design)

**Subject:** Tamanna Arora, a B.Tech CSE (AI/ML) student at Bennett University who builds AI/ML systems and full-stack products.
**Audience:** recruiters and engineering leads hiring an AI/ML and full-stack intern or new grad.
**Primary job:** get them into the projects, then to contact.
**Tone:** playful-technical, warm, hand-drawn line-art.

## The idea: "One pen, one street"

The whole site is drawn with a single technical pen on warm drafting paper. A small girl in round specs walks a street that runs **in time order**. The buildings are the work: the Bennett campus, a satellite dish watching the sky (TerraViT), a traffic intersection with cameras (the YOLO system), and a press shop with sensor pings (the IoT pipeline). The street doubles as a scale bar whose ticks are years (2024, 2025, 2026). Walking the street is walking the resume. That is the one bold thing; everything else stays quiet.

## Colour (5 values)

| Name | Hex | Role |
| --- | --- | --- |
| Vellum | `#FBF7EC` | Page background: warm drafting paper, slightly yellower than pleurat's `#FFFCF0` |
| Sheet | `#FFFDF7` | Raised surfaces: screenshot mats, nav bar |
| Ink | `#1C1914` | Text and the near-layer pen lines. A warm near-black, not `#111` |
| Graphite | `#6F685B` | The muted second half of the headline, secondary text, mid-layer lines |
| Pencil | `#CFC6B3` | Far-layer city lines, hairlines, disabled |
| Marigold | `#F2A41C` (fill), `#9A5F00` (text on Vellum) | The single warm accent, and it means **lit or real**: lit windows, the active nav stop, the highlighter swipe behind a real metric. Never decoration and never a big button fill |

Why marigold: it's the warm flower of Indian streets, and the amber of the traffic light in her own YOLO project. It is distinct from pleurat's amber CTA role and from the terracotta and clay defaults.

## Type

- **One family: Mona Sans** (variable, OFL; weight 200–900, width 75–125). It's GitHub's typeface, a quiet nod for an engineer, and unlike General Sans (pleurat) or Inter.
- **Headline:** weight ~640, width ~110 (slightly expanded, like street signage), tracking −0.025em, two lines. Line 1 in Ink, line 2 in Graphite: the brief's muted second half.
- **Body:** weight 420, width 100, 18px, line-height 1.55, measure ≤ 68ch.
- **Labels:** sentence case at width 112 and weight 560, so expansion does the job that capitals and tracking usually do.
- **Numbers:** tabular figures. Real metrics (99.8%, 285 FPS, 92.1% mAP@50, 30s → under 6s, 14+ machines) sit on a hand-drawn marigold highlighter swipe.

## Texture

- **Paper grain:** a fine SVG noise at ~3% over Vellum. Felt rather than seen.
- **The street is a ruler:** a 1.5px ink baseline with tick marks and year numerals under the city. The same tick rhythm returns as the section dividers, which replaces pleurat's ruled margins.
- **One pen:** every line on the page (city, dividers, icons, focus rings, screenshot frames) uses a 1.5px round-cap, round-join stroke. Three tones only: Ink for near, Graphite for mid, Pencil for far.

## Layout concept

Left-aligned throughout. Text sits on a 12-column grid with a wide left margin, and the city strip is full-bleed.

```
┌───────────────────────────────────────────────────────────────┐
│ [route-line nav: stops for Work · Experience · Skills · …]   │ ← sticks on scroll
│                                                               │
│  Headline line one in ink,                                    │
│  headline line two in graphite.                               │
│  One plain sentence.            [Open my projects] [Email me] │
│                                                               │
│ ~~far city~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ │ pencil
│ ~~~mid city~~~~~~📡~~~~~~~~🚦📷~~~~~~~~🏭~~~~~~~~~~~~~~~~~~~ │ graphite
│ ~near~~~👓(mascot)~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ │ ink
│ |____2024____|________2025________|________2026________|      │ street = ruler
├───────────────────────────────────────────────────────────────┤
│ Selected work: large screenshot slots right after the hero    │
│ [ TerraViT        ][ Traffic Violation AI ]                   │
│ [ IoT press       ][ SafeNet              ]                   │
│ [ Khandelwal Busbar site ][ Lehar Technologies site ]         │
│ each: title, one line, real numbers on marigold highlighter   │
├───────────────────────────────────────────────────────────────┤
│ Experience (a real sequence, so dates lead)                   │
│ Skills (grouped lists, no logo wall)                          │
│ Recognition                                                   │
│ Contact: the street ends here and the mascot waves            │
└───────────────────────────────────────────────────────────────┘
```

## The mascot

An original girl, shorter than the buildings' doors, in **round specs** that catch a marigold glint. She has a low ponytail, an oversized shirt over trousers, a tote with a laptop, and a small glass of cutting chai where pleurat's walker has coffee. She's drawn in the same 1.5px pen with flat Vellum and Sheet fills, and marigold only on the specs glint and the chai. Poses: walk cycle (6–8 keys), idle, wave, look-around.

## Principles

1. **One pen.** If a line isn't 1.5px round-cap in Ink, Graphite or Pencil, it doesn't belong.
2. **Marigold means lit or real.** It's used only for real numbers, the active state, and lit windows.
3. **The street is the timeline.** The city is chronological, and its numbers are years. That's the only numbering on the page, because it's a real sequence.
4. **Spend boldness once.** The city carries the personality. Work, experience and skills are calm typographic lists with generous space.
5. **No template chrome:** no ALL-CAPS eyebrows, no monospace labels, no "A · B · C" meta strings, no `→` or `↗` glued to button text, and no identical rounded cards with grey shadows.

## Review against the generic default

- **Buttons:** I first had marigold-filled buttons. That's pleurat's signature, so the primary button is now Ink with Vellum text, and marigold is kept for "lit or real".
- **Texture:** I first had ruled-paper margins, which is pleurat's texture. It's now the street-as-ruler, which carries real information (years).
- **Numbering:** the research suggested numbered nav stops. That numbering isn't a real sequence, so stops are named, not numbered. This is a disagreement between two skills, flagged below.
- **Cream and a muted headline half:** this skill lists both as common AI tells, but the brief asks for both. The brief wins. To keep them from reading as defaults, the cream is a specific drafting-paper tone with grain, and the muted half is a full second line, not one accented word.

## Skill disagreements (for Tamanna to decide)

1. **Numbered nav stops.** ui-research recommended "01 Work … 06 Contact" (after Lynn Fisher). frontend-design says numbering is only for real sequences.
   - Proposed: named stops in the nav, with years only on the street, which is a real timeline.
2. **Cream background and muted headline half.** frontend-design calls both generic tells; the brief asks for both.
   - Proposed: keep them (the brief wins), and make them specific as described above.
