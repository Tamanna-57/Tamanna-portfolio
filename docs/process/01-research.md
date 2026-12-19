# Step 1.1 — UI research (emil:ui-research)

**Question this research settles:** what makes a portfolio feel hand-made rather than generated, and what should Tamanna's navigation be, given pleurat.com's nav scrolls away and reads generic?

## Recommendation

The hand-made feel never comes from one flourish. It comes from a single drawn system applied everywhere: one line weight for every illustration (pleurat), wayfinding that belongs to the world of the site (Lynn Fisher's numbered table of contents), and small self-drawing details that reward attention (Josh Comeau's logo). For Tamanna, the city line is the system: the same 1.5px stroke draws the street, the section dividers and the nav. The nav should be a **route line with numbered stops** where the mascot marks "you are here". It sticks on scroll, unlike pleurat's, and on phones it becomes a bottom route bar, unlike Brittany Chiang's index, which disappears below desktop.

## What I found

| Finding | Who does it | How I know | For us |
| --- | --- | --- | --- |
| The walker is a CSS-keyframed rig, not frames: separate groups for thigh, knee, foot, bob, rise, carry and shoulder, all on one **840 ms** linear loop. The city scrolls past while the walker stays put, and the caption swaps to the company and role as each building lights amber | pleurat.com | Measured (`document.getAnimations()`), 8 timed captures | Keep the idea, not the drawing. One shared cycle clock for every limb keeps the gait coherent. Our brief asks for 6–8 key poses, so author the poses and drive them on one timeline |
| One stroke weight and one accent unify everything: tokens `#FFFCF0` page, `#16140E` ink, `#57534A` / `#8B8577` secondary ink, `#F3B44A` amber, plus a 5 px ruled-paper texture in the margins | pleurat.com | Read in source CSS (`--sv-*` variables) | This is the "feel" to keep: warm cream, near-black, one warm accent, a ruled margin |
| The nav **scrolls away**: after 1,600 px of scroll the header sits at −1,600 px, so there is no wayfinding past the hero. The mobile menu takes 620 ms `cubic-bezier(.76,0,.24,1)` | pleurat.com | Measured | Why it feels generic: logo, four text links, toggle, CTA, then nothing. Ours must stay reachable |
| The home page *is* the nav: a book-style contents list (ABOUT … I, WORK … II) with dotted leaders and Roman numerals. Inner pages repeat the chapter numeral above the title. Hover is a 1.05 scale, 100 ms ease-in-out. A version number (v. XIX) shows the site is redesigned every year | lynnandtonic.com | Measured, screenshots | Numbered stops make wayfinding feel authored. Borrow numbering ("01 Work … 06 Contact"), not the ornate serif |
| The logo's doodled "W" redraws on hover: `selfDraw` 600 ms + 150 ms, letters scooch 300 ms, icons drop in staggered from 600 to 900 ms. There's a sound toggle in the header | joshwcomeau.com | Measured (`getAnimations` on hover) | Self-drawing line art on hover is our DrawSVG language. Keep it to one or two places |
| Sticky left-column index (About / Experience / Projects). The active item's line grows from 32 to 64 px and brightens, with a 150 ms `cubic-bezier(.4,0,.2,1)` transition. On phones the index is `display:none` | brittanychiang.com | Measured | A scroll-spy works, but it needs a phone form. Also, this exact layout is one of the most-cloned dev portfolio templates, a template signal to avoid |

Accessibility baseline: the WAI-ARIA disclosure navigation pattern. The toggle button carries `aria-expanded`, Escape closes the panel and returns focus to the button, and the current link gets `aria-current` ([W3C APG](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/), documented).

## Three nav patterns better than pleurat's

1. **Chapter index** (Lynn Fisher). Sections numbered like book chapters, shown as a contents list in the hero, with the number repeated at each section. Feels authored, and needs no sticky bar.
2. **Scroll-spy index** (Brittany Chiang). A persistent list whose active marker grows as you scroll, so you always know where you are. It needs a phone version, which hers lacks.
3. **Route line** (a synthesis for this site). A thin street line with numbered stops for the sections. The mascot head marks the current stop, and clicking a stop goes there. It sticks to the top on desktop and becomes a bottom bar on phones. It ties the nav to the city instead of sitting on top of it.

## Skip

- **Josh's 3D-rendered mascot:** the brief is flat line-art, and Three.js is off the table.
- **Brittany's navy palette, cursor spotlight and two-column layout:** cloned so often it reads as a template.
- **Lynn's ornate display serif:** wrong tone for playful-technical, and the brief asks for one sans-serif.
- **pleurat's mock product dashboards:** they show invented numbers (e.g. "64.2% activation"). Our rule is real resume numbers only, so diagrams may carry only real figures.

## Couldn't check

- **cassie.codes** is retired: it shows only a farewell note, so its SVG animation work couldn't be studied. I swapped in brittanychiang.com.
- **Josh's sound effects:** the headless browser has no audio.

Screenshots: `docs/process/research-shots/`.
