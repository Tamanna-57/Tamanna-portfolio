# Steps 1.3 to 1.5: Hallmark custom direction, Impeccable typeset and colorize, Picks

## Hallmark pre-flight

- **Project state:** no `DESIGN.md`, no `package.json`, no fonts, palette or motion in use. The old site under `Portfolio Website Build/` is discarded by request (cached in `.hallmark/preflight.json`).
- **Product reachable:**
  - https://khandelwal-busar-group.vercel.app answers 200, titled "Khandelwal Busar Group". Please confirm it's the Khandelwal Busbar site.
  - Lehar Technologies site: no URL yet.
- **Four questions, answered by the brief:**
  - Material: the resume, GitHub links, and the live sites she built.
  - Audience: recruiters and engineering leads.
  - Use: open projects, then contact.
  - Tone: playful-technical, warm, hand-drawn line-art.
- **Job:** hire (`anatomy.md`).
  - Email in the nav and again after the work.
  - The work is the page.
  - Ends on contact details.

## Three directions, gone wide

1. **One pen, one street** (chosen). A chronological line-art street is the hero and the timeline. One 1.5px pen draws everything, and marigold means "lit or real".
2. **Lab notebook.** Each project as an annotated engineering page, with real metrics as margin notes. Rejected as the lead: paper-notebook is a spent look (Hallmark), and it buries the walker. *Borrowed:* marginalia as the way real numbers sit beside project text.
3. **Signal box.** The page as a traffic-signal panel, each section a signal state. Rejected: a gimmick that only fits one of her projects. *Borrowed:* marigold is the traffic light's amber, the "get ready" light, so it marks what is live.

## Type (Impeccable typeset; mode: Experience)

One family: **Archivo** (variable, OFL; width 62 to 125, weight 100 to 900). Hierarchy runs on three channels: size, weight and **width**. Expanded width is the signage voice of the street.

| Role | Size at 1440 (fluid) | Weight | Width | Line-height | Tracking | Use |
| --- | --- | --- | --- | --- | --- | --- |
| display | 76px, `clamp(2.75rem, 1.45rem + 3.9vw, 4.75rem)` | 680 | 114 | 1.0 | −0.028em | hero h1, two lines, line 2 in graphite |
| section | 44px, `clamp(2.25rem, 1.75rem + 1.4vw, 2.75rem)` | 680 | 110 | 1.06 | −0.02em | h2 (Hallmark 78: ≥40px at 1440) |
| title | 26px, `clamp(1.375rem, 1.2rem + 0.5vw, 1.625rem)` | 560 | 106 | 1.18 | −0.01em | project names, roles |
| lead | 21px | 400 | 100 | 1.45 | 0 | the hero's one sentence |
| body | 18px | 400 | 100 | 1.58 | 0 | prose, measure 62ch |
| label | 15px | 560 | 106 | 1.35 | 0 | nav stops, dates, stack lists, button text (sentence case, untracked) |
| figure | inherits | 560 | 100 | inherits | 0 | real metrics: `tabular-nums lining-nums` on the marigold highlighter |
| street | 13px | 560 | 112 | 1 | 0.01em | year numerals on the street ruler (inside SVG) |

- **Weights:** exactly three across the page (400, 560, 680), per Hallmark F19.
- **Ratio:** about 1.33 (a perfect fourth) from an 18px body, with the display one step past it.
- **Wrapping:** `text-wrap: balance` on heads, `pretty` on body. Heads carry `overflow-wrap: break-word; min-width: 0` (Floor 5).
- **Delivery:** Archivo self-hosted as a Latin-subset variable woff2 (one file), `font-display: swap`, metric-matched fallback (Arial with `size-adjust`), `font-synthesis: none`.

## Colour (Impeccable colorize; posture: Restrained, warm temperature)

OKLCH tokens, hex for reference. Contrast was measured, not estimated.

| Token | Hex | OKLCH | Role | Contrast |
| --- | --- | --- | --- | --- |
| `--color-paper` | `#FBF7EC` | 97.6% 0.015 90 | canvas | n/a |
| `--color-sheet` | `#FFFDF7` | 99.4% 0.008 91 | screenshot mats, sticky nav | 1.05 vs paper |
| `--color-ink` | `#1C1914` | 21.5% 0.011 81 | text, near-layer lines, primary button | 16.4 on paper |
| `--color-ink-2` | `#4A443A` | 38.9% 0.018 81 | secondary text | 9.0 |
| `--color-graphite` | `#6F685B` | 52.0% 0.022 83 | headline line 2, meta, mid-layer lines | 5.15 (body-safe) |
| `--color-pencil` | `#CFC6B3` | 82.9% 0.028 86 | far-layer lines (decorative only) | n/a |
| `--color-rule` | `#DED7C7` | n/a | hairlines | decorative |
| `--color-accent` | `#F2A41C` | 77.6% 0.159 74 | marigold: lit windows, active stop, specs glint. **Never text** | 1.94: fill only |
| `--color-accent-wash` | `#F7D28E` | n/a | highlighter swipe behind real figures | ink on it 12.2 |
| `--color-accent-ink` | `#9A5F00` | 53.9% 0.118 68 | accent as text (link hover underline) | 4.89 |
| `--color-focus` | `#B86E00` | 60.6% 0.136 65 | 2px focus ring, 2px offset | 3.72 on paper, 4.4 on ink |

- **No semantic colours.** There is no form, only an email link and a copy button whose status is text.
- **Accent footprint:** under 5% of any viewport.
- **No dark mode** (light only, by the user's earlier answer).

## Picks

**Hallmark · v2.0.0 · custom**

- **Idea:** one pen, one street. A small girl in round specs walks a line-art street that runs in time order, past the things Tamanna built, and the street's ruler marks the years.
- **Look:**
  - Paper `#FBF7EC` drafting cream, the brief's "warm cream", without grain.
  - Ink `#1C1914`.
  - One accent: marigold `#F2A41C`, the traffic-light amber of her own YOLO project, which means "lit or real".
  - One face: Archivo, with width as the signage voice (display at width 114).
- **Chrome:**
  - **Nav:** two options, per your brief at Step 4. Leaning: (a) a **route line**, a sticky thin street with named stops where the mascot's head marks where you are, which becomes a bottom bar on phones; (b) a **chapter index** in the hero plus a slim sticky bar with your name and email.
  - **Footer:** the street's last stop. One line with email, GitHub, LinkedIn and LeetCode, then the copyright.
- **Hero:**
  - **Custom posture:** headline on columns 1 to 8, the one sentence and two actions ("See my projects", primary in ink; "Email me", secondary in outline) below it.
  - **City strip:** full-bleed, about 220px tall, as three parallax layers (far in pencil, mid in graphite, near in ink with the year ruler).
  - **Fold:** everything fits at 1280 × 800 (Floor 44b).
- **Signature:** the walk. She passes the Bennett campus (2024), the TerraViT dish watching a satellite (2025), the traffic junction with cameras, and the press shop with sensor pings (2026). The caption changes to the real fact for each landmark.
- **Sections:**
  1. Hero (the street)
  2. Selected work, right after the hero. Six projects with large picture slots: four labelled slots and two live captures. One plain line each, real figures on the highlighter.
  3. Experience: Lehar Technologies, with dates leading.
  4. Skills, as grouped lists.
  5. Recognition
  6. Contact, where the street ends and she waves.
  7. Footer
- **Material:**
  - **Real:** every figure and fact from `resume.pdf`, the email, GitHub (Tamanna-57).
  - **Pictures:** two `capture.mjs` screenshots of the live client sites, plus four labelled slots (TerraViT, Traffic Violation AI, IoT press, SafeNet), per your rule.
  - **Absent:** logos, quotes, portrait, LinkedIn and LeetCode URLs, the Lehar site URL.
- **Waivers planned:**
  - **80 (drawn illustration):** the mascot and city are your signature.
  - **81 (empty picture):** you asked for labelled slots, not library stand-ins.
  - **38iii (accented phrase):** your brief pins the muted second line, once, in the hero.
- **Sweep:** runs after the build (Step 4).

*System portable? Say `lock the system` for a `design.md`.*

## Where skills disagree (your call; defaults shown)

| # | Disagreement | Default I'll take unless you say otherwise |
| --- | --- | --- |
| 1 | **Font.** frontend-design picked Mona Sans. Hallmark refuses it, because its "Midnight" theme already uses it as display | **Archivo** (cleared by Hallmark; set against Rethink Sans, Supreme and Overpass on the real headline) |
| 2 | **Texture.** The frontend-design brief had paper grain. Hallmark lists "paper or grain as a surface" as a spent look | **No grain.** Texture comes only from the street ruler, which carries real years |
| 3 | **Nav numbering.** ui-research suggested "01 Work … 06 Contact". frontend-design allows numbers only for a real sequence | **Named stops.** Years appear only on the street, which is a real timeline |
| 4 | **Muted second half of the headline.** Your brief asks for it. frontend-design and Hallmark (38iii) call a colour-split headline a generated tell | **Keep it** (your words win). Whole second line, hero only, waived on record |
| 5 | **Parallax.** Your Step 5 asks for city layers at different speeds. Hallmark's craft file says "never parallax" | **Keep it** (your words win). Scrubbed, transform-only, off under reduced motion |
| 6 | **Missing pictures.** Hallmark fills them with library photos. Your rule says labelled slots | **Labelled slots** (your rule) |
| 7 | **Focus colour.** Hallmark wants the focus ring within 5% lightness of the accent, but that marigold is only 1.94:1 on cream, below the 3:1 Floor | **Deeper marigold `#B86E00`** (3.72:1); the contrast Floor wins |

## Content questions this brief raised

1. **Your role now.** This brief and `resume.pdf` say you're currently an SDE intern at Lehar Technologies. Last time you told me Lehar ran Feb to Nov 2026, then Metal Coatings (India) Ltd. from Nov 2026. Which should Experience show?
2. **Newer resume facts.** Your newer resume adds Prakriva and "Finalist, HackSynergy 2026". This brief says to use only `resume.pdf`, so I've left them out. Add them?
3. **URLs.** Please send the Lehar Technologies site URL and your LinkedIn and LeetCode links, and confirm that https://khandelwal-busar-group.vercel.app is the Khandelwal Busbar site.
4. **Stack.** You said Next.js earlier; this brief says plain HTML/CSS/JS. I'm following this brief.
