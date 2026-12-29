# Design: Tamanna Arora, portfolio (iteration 2)

Iteration 1's "one pen" system is retired. On 2026-12-19 Tamanna asked for the reference's (pleurat.com) exact font, colours and palette, its walking-journey hero, and its 3D wall of project screens. This file records that system. `css/tokens.css` is the source of truth.

## Type
- General Sans 400/500/600 (Fontshare, self-hosted in `assets/fonts/`).
- Headline: `clamp(38px, 4.05vw + 1px, 65px)` (59px at 1440), weight 500, tracking −0.03em, leading 1.04. Two lines; the end of line 2 is muted in `--ink-3`.
- Lead: 20px/1.55 in `--ink-2`. Body: 18px. Buttons and labels: 16px, weight 500.
- Journey caption: name `clamp(20px, 1.55vw + 1px, 25px)` weight 500 (−0.02em), role 16px in `--ink-3`.
- Console bar: 13px uppercase, weight 500, tracking 0.14em (state label 0.16em at 74% ink).

## Colour
| Token | Value | Use |
|---|---|---|
| `--page` | `#FFFCF0` | page and sheet |
| `--paper-2` | `#F3EDD6` | console ground |
| `--board` | `#E7E7E4` | screen wall ground |
| `--ink` | `#16140E` | text |
| `--ink-2` | `#57534A` | lead |
| `--ink-3` | `#8B8577` | muted headline, roles, footer |
| `--amber` | `#F3B44A` | primary button, console bar, active sign edge |
| `--line` | `rgba(22,20,14,.16)` | the sheet frame, nav rule, ghost buttons |
| `--ruling` | 1px lines every 5px at 5% ink | the margins outside the sheet |

The street's facade pastels (butter `#F2E3B6`, blush `#E9CFC5`, sage `#CBD5BE`, sky `#C9D6DC`, cream `#EFE9D2`, slate `#6E675C`) live in `js/street.js`.

## Layout
- **Sheet:** a framed sheet `min(100% − 8vw, 1600px)` on ruled paper. Content is inset 23px.
- **Nav:** 68px tall with a 1px rule. It's a placeholder until Tamanna picks one.
- **Hero:** grid of 1.15fr / 0.85fr with a 60px gap. The headline is on the left; the lead and two buttons are on the right.
- **Buttons:** square, 13px × 22px padding. Amber primary; the ghost has a 1px line. Both carry a 14px ↗ arrow.
- **Street:** starts `clamp(84px, 12.5vh, 146px)` below the hero and runs full sheet width, `clamp(150px, 13.2vw, 212px)` tall.
- **Console:** a 40px amber bar over the screen wall, which is `clamp(420px, 48.75vw, 702px)` tall.

## The two 3D pieces (three.js r186, vendored in `js/vendor/`)
- **Journey street** (`js/street.js`):
  - **Scene:**
    - A low-poly town merged into one vertex-coloured mesh per tile, with three tiles for a seamless loop.
    - Lambert shading, a hemisphere light plus a warm sun with PCF shadows.
    - A near-orthographic camera (fov 11°, 11° down).
  - **Stops and captions:** seven journey stops with canvas-texture signs. The sign nearest the walker gets an amber edge, and the caption shows that stop's name and role.
  - **Walker** (`js/walker.js`): an SVG rig driven from 8 walk keys with smooth interpolation, its stride matched to the pavement speed of 58 px/s.
- **Screen wall** (`js/board.js`):
  - One full-screen `ShaderMaterial` over an atlas of 15 screens from 10 live sites, shown as rounded 3:2 cards.
  - It drifts slowly. Dragging pushes it, with momentum; horizontal wheel input pans it, while vertical wheel input is left to the page.
  - The edges bend like a shallow bowl, with frosted glass and a slight colour split.

## Motion and performance rules
- **Never touch the page's scroll position from script.** No `scrollIntoView` and no scroll hijacking; iteration 1's backward scroll jumps came from that.
- **Paused when not needed:** both canvases stop when off screen or when the tab is hidden.
- **Software WebGL:** with no GPU, each canvas draws one still frame.
- **Frame guard:** slow frames drop resolution to 1x and turn off shadows; if frames stay slow, the animation freezes.
- **Reduced motion:** the street is still, the walker stands idle, and the wall stops drifting.
- **Fallbacks:** without WebGL or JavaScript, a still street image (`assets/street-still.webp`) and a static grid of screens show instead.
- **Entrance:** the headline lines, right column and street rise 22px once (0.8s, staggered 90ms).

## Iteration 3 sections (2026-12-19)
- **Screen wall motion:** drifts straight up (24 px/s, bottom to top, like the reference) and also moves with the page scroll (0.45×). Cards are light mats (`#F1EFEA`) with the site inset at the top and running off the bottom.
- **Section tabs:** a 1px hairline across the sheet with an amber label tab flush left (13px uppercase, 0.14em).
- **Expertise** (`#expertise`), reworked in iteration 4 to the reference's split:
  - **Layout:** the words stay put. A sticky column (top 25svh, 50svh tall) holds the three texts stacked in one grid cell; only the active one shows, coming into focus (opacity + 6px blur, 0.6s). Title clamp(30px, 2.7vw, 42px)/500, description 20px at 34ch, three one-line bullets (max 26rem) with 8px amber squares. Columns: 26rem and 46rem, centred.
  - **Cards:** the three cards scroll past on the right (stage aspect 10:8.1, at most 72svh tall). The card crossing the middle of the screen is active: full strength, with the light rising from the bottom (a dome mask, 0.8s). The others rest at 22%. Each card lifts in once (clip from the bottom plus a 56px rise).
  - **Scenes:** every size is in cqw, so a card scales as one picture. One app window (`#FFFEFA`, a bar with three squares and a breadcrumb) runs off the bottom of a tinted stage (`#F4EBDE`, `#E7EEE0`, `#E4EBF0`), with a phone, panel or toast overlapping it.
    - Development: the KBI Wires admin publishes a product, beside a real screenshot of the live site.
    - AI & ML: validation numbers for the traffic models, cycling every 2.6s, plus Prakriva and TerraViT.
    - Manufacturing & ERP: the MCIL press line, live sensors, and a QR fault report on a phone.
    - Only real facts are used.
  - **Playback:** a scene plays only while its card is active and on screen. Loops animate only opacity and transform.
  - **Phones (≤960px):** each text sits above its card.
- **Skills** (`#skills`): headline (48px/500, muted phrase) whose words come into focus one after another (45ms apart). Then one row of the 10 skills recruiters look for most, from the resume (`#EFE9D2` tiles, 1px line, Simple Icons CC0 logos in brand colours). The tiles rise in from the bottom, left to right, 90ms apart. Phones show two rows of five.
- **The reference's "can't share" strip is intentionally left out.**

## Iteration 5: the Work section, her desk and the work book (2026-12-23)
- **Story:** the walk continues. In a pinned stage (330svh of scroll, 100svh tall) she walks in from the left, sets her cutting chai down and waves, then the camera rises over the desk to the work book. Scroll drives the walk and the camera; nothing moves the page scroll from script.
- **Room:** modelled in code in the street's flat low-poly style, all vertex colours on one material: cream wall `#F4ECD6`, oak desk `#C9A47E`, a window onto a skyline, a cork memory board, an amber lamp, a plant, a pencil and sticky notes. Daylight from the window (one directional light with a frozen shadow map), a hemisphere fill, a small warm lamp light.
- **Book:** an ink cloth hardcover `#2E2924` with amber foil and her silhouette. The cover swings on the spine; the contents page jumps to any project; pages curl as they turn (a vertex shader bends each sheet around the spine; a pool of four sheets riffles through jumps). Turn by clicking a page, dragging its corner, the arrow keys or the book bar; the corner lifts under the pointer.
- **Pages:** 1024x768 canvases in General Sans on ruled paper: chapter, title, role, a short lede, up to three real numbers, points and the stack on the left; a taped-in photo of the live site (hover scrolls the real captured site), a results table or a diagram on the right. Every fact is from the resume, the repos' READMEs or the live sites.
- **Phones:** the open book is read one page at a time; the bar adds "As a list".
- **Fallbacks:** reduced motion shows the book at once without pinning; no WebGL shows the same pages as a plain list (also always available to screen readers and from "Read as a list").
- **Performance:** renders only when something changes (scroll, pointer, a page in motion); 19 draw calls, about 2.4k triangles. Without a GPU it draws at 0.6 pixel ratio, without antialiasing and at most 10 times a second.

## Iteration 6: how she moves (2026-12-23)
- **Rig:** every pose (walk, idle, reach, wave, look) is one set of joint angles, so poses crossfade (0.3 to 0.45 s, ease in-out) instead of snapping. Idle breathes (3.4 s cycle) and she blinks every 2.4 to 5.6 s, sometimes twice.
- **Wave:** kept simple, one wave: the elbow comes out in front at chest height and the forearm makes one easy swing (1.25 a second), so the hand waves clear of her face; the body barely moves.
- **Desk walk-in:** scroll sets where she should be; she walks there at her own pace (a stroll up to 9.5 units/s, brisk up to 16 if you scrolled far ahead), easing in and out, and her steps follow the ground she covers, so her feet never slide. She turns round rather than flipping when you scroll back.
- **Arrival routine, on her own clock:** a beat, then she leans in and sets the chai on the desk where her hand is, waves once (a single easy swing, about 0.8 s) and the camera moves on to the work book by itself while she fades. Scrolling back into the walk undoes it (beats in `BEAT` in js/work/desk.js).
- **Place in the page (2026-12-24):** the Work section is the last section, after Skills: the journey ends at her desk. The nav follows the page order: Journey, Expertise, Skills, Work.
- **Smoothness:** the scene follows an eased copy of the scroll position, so wheel steps glide. One loop moves her every frame; the 3D scene redraws only when the camera or the book changes.

## Iteration 7 (2026-12-25), replaced the same day
The right-to-left reel with her walking under it. Tamanna then sent a screen recording of pleurat.com and asked for its effects and look instead, with the girl only in the footer.

## Iteration 8: the Work page (2026-12-25), opening, ring and pinned projects replaced by iteration 9
Matched to Tamanna's recording of the reference (pleurat.com/ai), with her projects, words and colours.
- **Pages:** Work is its own page, `work.html`. The home page keeps the hero street, the wall of sites, Expertise and Skills. The 3D work book is off the page; its code is parked in `js/work/book.js`, `js/work/desk.js`, `js/work/pages.js` and `css/book.css`.
- **Between pages** (`js/transition.js`): eight cream steps with an amber edge fall from the left (0.5s, 45ms apart), the page's name shows in the middle with an amber dot, then they climb out from the right. Links opt in with `data-to="Name"`. Skipped with reduced motion.
- **Opening:** centred headline (clamp 40 to 96px, second line muted) that comes into focus word by word, then the ring.
- **Ring** (`js/work/ring.js`, plain WebGL2, one pass): 16 real screens on a band turning right to left at 28px/s. Cards are 53.5% of the band's height and grow to 1.87x at both ends, where they smear and split into colour. It arrives flat and curls in 1.3s. Drag to spin, click a screen to open it, scrolling adds speed. No WebGL: a still row.
- **Projects** (`js/work/reel.js`): pinned, 58svh of scroll each. Each full-width panel, in the project's own colour (`panel` and `on` in `projects.js`), wipes up over the last while its screens stay put. The caption blurs in; 20 dashes show the place and jump. Reduced motion and very short screens get a plain stack.
- **Opened project:** a sheet that slides up (0.55s) and drops back. Address `#project/<id>`.
- **What the work does:** seven rows, one proven fact for each kind of work.
- **Footer:** amber button, her journey street with the walking girl (Work page only, since the home hero already has it), then four columns.

## Iteration 9: the curved shelf and the scrapbook (2026-12-26), replaced by iteration 11
From a screen recording Tamanna sent: a wall of project windows that bends away, with a 3D object and an index beside it. The idea is taken; the content, look and object are hers. It replaces iteration 8's ring and its pinned, wiping projects (both are in git at 4c7432a). Page transition, opened project, "What the work does" and footer are unchanged.
- **Layout:** two columns. Left, the left-aligned headline (clamp 40 to 80px), then one row for each project (14 since 2026-12-28, when Tamanna took six out): name (22px/500, amber arrow), role, screens. Right (25.5%, 270 to 400px), a sticky rail: the scrapbook above the index, an amber mark beside the project you are on.
- **Shelf** (`js/work/shelf.js`, plain WebGL2): every row stands on one cylinder (radius 1.12 column widths, facing you at 27% from the left, seen from 2.3 widths away) with the eye at the middle of the window, so rows low on the screen tilt up and rows high on it tilt down. Cards fade 42% into the page as they turn away.
- **Cards:** real screens, plus cards of facts in the project's own colour: numbers, points, what it is built with. Square corners, a hairline edge.
- **Motion:** a row glides in from the right the first time (1.25s), then drifts right to left as it climbs the screen, up to half a column. Dragging, a sideways wheel or the arrow keys take over from the drift. The card under the pointer steps forward. Clicking opens the project.
- **Scrapbook** (`js/work/scrapbook.js`, three.js): ring-bound, ink cover, amber spine. Name in the project's colour on the left page, its screens taped in on the right. The page turns (0.72s) to the project you are looking at and the stacks of paper grow and shrink with it. It sways with the scroll, spins by hand and comes back to face you; a click opens its project.
- **Phones:** the scrapbook sits under the headline and leafs through by itself every 2.8s; the index is hidden.
- **Cost:** nothing is drawn while nothing moves; pictures are let go when a row is far away.
- **Fallbacks:** reduced motion: no glide, drift, sway or page turning. No WebGL: flat rows, no scrapbook. No JavaScript: a plain list.

## Iteration 10: livelier home page (2026-12-28)
Tamanna sent yashf.in and asked for a livelier portfolio using references from it. What works there: things behave like real objects, they answer when touched, and the contact part has a sense of humour. None of its art, words or layouts are used; each idea grows out of her own street, laptop and chai.
- **She answers:** she stops, waves and says one line when clicked (both pages), and once by herself 1.8s after the home page opens. Speech bubbles are ink boxes, 15px/500.
- **Journey stamps** (`js/stamps.js`): eight perforated stamps (48x56, 32x40 on phones) in the street's colours, right of the caption. Faded until she reaches the stop, then postmarked (0.45s). Clicking one hurries the street to that stop; she always walks onwards.
- **Skills** (`js/stickers.js`): replaces the row of tiles. The same ten skills as die-cut stickers on her laptop lid, sized in cqw, slapped on one by one (75ms apart), draggable; on touch, sideways drags move a sticker and vertical ones scroll the page. Chai is the eleventh.
- **Say hello** (a closing contact section with a postbox and three question notes) was built and taken out the same day at Tamanna's request; it is in git at d2147c2.
- **Fallbacks:** reduced motion: no waving or walking, the stamps jump. No JavaScript: stickers sit still, no stamps.

## Iteration 11: the Work wall (2026-12-29)
From a recording Tamanna sent and asked to match exactly in its scroll effect; the cards, words and projects are hers. The shelf and the 3D scrapbook are gone (in git at 193336b).
- **Layout:** full-width, on ink. Each project is two rows of three cards: wide, square, square, then square, square, wide. A third of a window of empty wall between projects. Phones: wide, two, two, wide.
- **Scroll** (`js/work/wall.js`, plain WebGL2), corrected the same day after Tamanna found the first version laggy and the reference was studied running: the bend comes from speed, not from place.
  - The wall glides after the page's scroll (6.4 a second, 13 on touch). How far it trails is its speed; a third of a window counts as full.
  - At full speed the foot of the window grows 20% and cards there stand 25% further from the middle. It opens at 9 a second and closes at 3.5. At rest everything is flat.
  - A project leaves once its last row passes the middle: it fades to nothing and shrinks up to 10%.
- **Smoothness rules:** nothing is painted, decoded or measured while scrolling. Cards are baked pictures (`node tools/cards/bake.mjs` after changing a project or its screens), decoded off the main thread, handed over one a frame, four projects ahead. If frames run slow it draws fewer pixels, not fewer frames. No backdrop blur over the canvas.
- **Cards** (`tools/cards/cards.js`): the real cover, the name on the project's colour, then a phone, numbers, a screen or a point, what it is built with, and a screen on a laptop.
- **Bar:** the project you are on, a list to jump with, "Open project". A small label with role and stack follows the mouse.
- **Fallbacks:** reduced motion: a flat wall, no fading. No WebGL: the same cards as a plain grid. No JavaScript: a list.

## Iteration 12: the glass note, the films and a light wall (2026-12-29)
From Tamanna's second recording of the same reference (labs.griflan.com). The globe on its home page is not wanted; the straight wall stays.
- **Glass note:** a click on a project opens a pane that grows out of the mouse label (spring 260/25), follows the mouse (11 a second) and leans up to 4 degrees with its speed. A second click, Escape, or another project closes it. It flips under the label when there is no room above. The glass is drawn on the canvas: a blurred, smoked copy of what is behind it, bent at a 20px bevel. The words are real text on top.
- **On touch and keyboard** the note docks in the window and has a "See the full project" button. With a mouse, "Open project" in the bar does that.
- **Words** (`brief`, `proof` in `js/work/projects.js`): start with the problem in everyday language, then what it does, under 60 words; one line of proof in amber. No tool names. Facts only from the project's own data.
- **Films:** the first card plays the real site being scrolled (`assets/reels`, 13 seconds, silent, looped). Only the project in view plays; its neighbours load ahead. No film with reduced motion or data saver. The card itself is the film's first frame. Ten projects have one; MES, Refboard, Zoomeet and Luma have no scrolling page to film.
- **Light wall, for Tamanna to choose:** `work.html?base=beige` (paper-2) and `?base=cream` (page). Beige is the stronger one: the cream cards disappear into a cream wall. The dark wall is still the default until she picks.
