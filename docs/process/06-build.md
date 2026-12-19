# Step 4: Build (Hallmark), with emil-design-eng details

## How it's built
- **Files:**
  - `index.html`: built from `src/index.html` by `node tools/build.mjs`, which inlines the SVG art so the street renders without JavaScript.
  - `css/tokens.css`: the locked system.
  - `css/base.css`: Hallmark's floor.
  - `css/site.css`: the page.
  - `js/site.js`: copy email, toggletips, scroll position, nav B's disclosure.
- **No framework and no build step for the browser.** GSAP arrives in Step 5.
- **Sections:**
  1. Hero (the street)
  2. Work: one opened case (Traffic Violation AI), an index of TerraViT, IoT press and SafeNet, then the two company websites
  3. Experience
  4. Skills
  5. Recognition
  6. Contact, where she waves from the footer rule
  7. Footer
- **Picture:** one real screenshot, of the live Khandelwal site, captured at 2x desktop and phone and checked for personal data.

## emil-design-eng details
- **Buttons:**
  - press: `scale(0.97)` at 120ms ease-out
  - hover (only on `hover: hover` and `pointer: fine`): an opacity-only overlay at 220ms
- **Links:** instant colour step to `--color-accent-text`, and press at 0.7 opacity.
- **Focus:** 2px `--color-focus` ring, 2px offset, never animated.
- **Toggletips on real figures:**
  - hover waits 800ms, focus shows at once, and the next hover after one has opened is instant
  - Escape hides; on touch, a tap toggles
  - **without JavaScript the detail shows inline in brackets**
- **Copy email:** offered only where the Clipboard API exists. The label crossfades (opacity only), and a `role=status` line confirms only after the write succeeds.
- **Nav A marker:** moves with `transform` at 220ms ease-in-out.
- **Nav B panel:** enters with `@starting-style` from `translateY(6px) scale(.97)` with its transform origin at the pill. Escape and outside clicks close it and return focus.

## Sweep (sloplint `--render`, puppeteer-core with this machine's Chromium)
- **Result:** 0 FAIL.
- **Waived, with reasons in the CSS stamp:** 80, 81, 38iii, 68, 39b.
- **Dismissed:**
  - 46a: 99.9% recall is on the resume
  - 58: page word count; each screen is about 80 words
  - the font-fallback warning from the `file://` shots
- **Impeccable `detect`:** no findings.

## Where skills disagreed with DESIGN.md (DESIGN.md wins)
| Skill says | Done |
|---|---|
| emil: ease-out `cubic-bezier(.23,1,.32,1)` | DESIGN.md's `cubic-bezier(.16,1,.3,1)` |
| emil: colour hovers use `ease` transitions | Colour steps are instant; only transform and opacity animate |
| Hallmark: capture with `capture.mjs` (needs Puppeteer) | Same 2x desktop and phone captures taken with Playwright |
| Hallmark: a fresh-context finish review (subagent) | Not run, since you didn't ask for subagents. Steps 6 to 8 review the page with your listed skills |

## Slots still waiting for material
| Slot | What belongs there | Size |
|---|---|---|
| `traffic` | A traffic frame with detections drawn | 1600 × 1000 |
| `terravit` | TerraViT prediction map | 1600 × 1000 |
| `press` | Press monitoring dashboard (no customer data) | 1600 × 1000 |
| `safenet` | SafeNet student portal | 1600 × 1000 |
| `lehar` | Lehar Technologies home page, plus its URL | 1440 × 900 |

Also needed: LinkedIn and LeetCode URLs, and confirmation that https://khandelwal-busar-group.vercel.app is the Khandelwal Busbar site.
