# Design: Tamanna Arora, portfolio

The locked system, approved by Tamanna on 2026-12-19. It wins over every skill's own defaults. Every run reads this first, and pages share it. Change it on purpose; the file is the rule.

## System
- **Genre:** playful-technical (Hallmark custom). **Job:** hire. The visitor opens projects, then emails.
- **Theme:** custom. Idea: "one pen, one street". Vibe: "warm drafting paper, one pen, marigold lights".
- **Axes:** light/grotesk-sans/warm. Posture: Restrained (accent under 5% of any viewport).
- **Signature:** an original mascot (a girl in round specs, not tall) walks a chronological line-art street. The street's ruler marks the years. She passes Bennett (2024), the TerraViT dish (2025), the traffic junction and the press shop (2026).

## Tokens
`css/tokens.css` is the source of truth. The roles:
```css
:root {
  --color-paper: oklch(97.6% .015 90);  --color-sheet: oklch(99.4% .008 91);
  --color-paper-2: oklch(95% .021 89);  --color-paper-3: oklch(92% .027 88);
  --color-ink: oklch(21.5% .011 81);  --color-ink-2: oklch(38.9% .018 81);  --color-muted: oklch(52% .022 83);
  --color-pencil: oklch(82.9% .028 86);  --color-rule: oklch(88% .023 87);
  --color-accent: oklch(77.6% .159 74);  --color-accent-wash: oklch(88% .095 82);
  --color-accent-ink: oklch(21.5% .011 81);   /* ink on marigold, 8.4:1 */
  --color-accent-text: oklch(53.9% .118 68);  --color-focus: oklch(60.6% .136 65);
  --font-display: "Archivo";  --font-body: "Archivo";   /* one family */
  --stroke: 1.5px;  --radius-card: 14px;  --radius-media: 10px;  --radius-pill: 999px;  --shadow-card: none;
}
```
- **Marigold is never text.** It only marks something lit or real: lit windows, the active nav stop, the specs glint, and the highlighter wash behind a real figure. Marigold as text on paper uses `--color-accent-text` (4.89:1); text on a marigold fill uses `--color-accent-ink`.
- **Ink 2 on wells.** On `--color-paper-3`, secondary text uses `--color-ink-2`, because muted is only 4.36:1 there.

## Type (Archivo variable: weight 100–900, width 62–125%)
| Role | Size | Weight | Width | Leading | Tracking |
|---|---|---|---|---|---|
| display (h1) | `--text-display`, 76px at 1440 | 680 | 114% | 1.0 | −0.028em |
| section (h2) | `--text-section`, 44px | 680 | 110% | 1.06 | −0.02em |
| title (h3) | `--text-title`, 26px | 560 | 106% | 1.18 | −0.01em |
| lead | 21px | 400 | 100% | 1.45 | 0 |
| body | 18px, measure 62ch | 400 | 100% | 1.58 | 0 |
| label, nav, button | 15px, sentence case | 560 | 106% | 1.35 | 0 |
| street numerals | 13px | 560 | 112% | 1 | 0 |

- **Weights:** three only (400, 560, 680).
- **Figures:** `tabular-nums lining-nums`.
- **Wrapping:** `text-wrap: balance` on heads, `pretty` on prose.
- **Headline:** two lines, with line 2 in `--color-muted` (brief-pinned, hero only; Hallmark waiver 38iii).

## Space and layout
- **Spacing:** 2, 4, 8, 12, 16, 24, 40, 64, 96, 144 (`--space-3xs` to `--space-4xl`).
- **Container:** 1440, gutter 64 (24 under 60rem, 16 under 40rem). Section gaps 120, 144 and 176, varied.
- **Alignment:** left-aligned throughout. The street is full-bleed, `--street-height` 176 to 232px.

## Lines (the one pen)
- **Stroke:** every drawn line is `--stroke` 1.5px with round caps and joins.
- **Three tones:**
  - near: ink
  - mid: muted (graphite)
  - far: pencil
- **No other textures:** no grain and no shadows.

## Controls
- **Primary:** ink fill, paper text, pill radius, 48px tall, label style. One per page section.
- **Secondary:** 1.5px ink outline, same radius and height.
- **Focus:** 2px `--color-focus` outline with 2px offset, instant.
- **Hover:** one signal per element.

## Motion
- **Character:** calm and physical. Only `transform` and `opacity`.
- **Durations:**
  - micro 120ms (press)
  - short 220ms (hover, tooltip)
  - long 420ms (reveal, menu)
  - one walk key 110ms (8 keys make an 880ms stride)
  - city draw-in 1200ms, once
- **Easings:** out `cubic-bezier(.16,1,.3,1)` for arrivals, in `cubic-bezier(.7,0,.84,0)` for exits, in-out `cubic-bezier(.65,0,.35,1)` for toggles. Linear only for scroll-scrubbed motion.
- **Scroll:** the walk is scrubbed by scroll. Parallax is brief-pinned: three layers at different speeds.
- **Reduced motion:** everything shows its end state at once, and the mascot stands in her idle pose.
- **Without JavaScript:** content is visible.

## Waivers on record
- **80 (drawn illustration):** the mascot and city are the user's signature.
- **81 (empty picture):** the user asked for labelled slots for pictures not given.
- **38iii (accented phrase):** the muted second headline line, hero only.
- **68 (empty slots):** four labelled project slots in the index, by the user's rule.
- **39b (control height):** inline toggletip figure buttons inside sentences, each with a 46px hit area.
- **Parallax:** pinned by the user's brief.
- **Impeccable `cream-palette`:** the cream is brief-pinned.

## Exports
`css/tokens.css` in this project.
