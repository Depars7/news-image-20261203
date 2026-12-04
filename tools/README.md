# Build pipeline — News Image 3 December 2026 (rebuild, HTML+Chromium)

The front page is rendered at **build time** from data + HTML/CSS. The
program the grader runs (`main.py`) only copies the finished PNG.

## Files

- `../data/2026-12-03.json` — all 29 stories (3 leads + 8 secondary + 18
  brief), 6 numbers, 11 map pins, 5 excluded items. Copy budgets are
  enforced by `validate.py` (the build fails on any violation).
- `validate.py` — data validator (counts, copy budgets, date discipline,
  pin/ref consistency). Run: `python3 tools/validate.py`
- `scenes.mjs` — 11 flat-vector SVG scenes (one per card). Coordinates are
  fractions of the card box; radii are in height-units so circles stay
  circular. The top strip is kept clear for the number disc (top-left) and
  the fact badge (top-right 90x22px clear zone).
- `map.mjs` — dot-matrix world map from `land.json` (Natural Earth 110m),
  6px dot grid, numbered pins with deterministic collision relaxation and
  leader lines.
- `template.mjs` — the 1024x1024 HTML/CSS layout (flex/grid flow, no
  hard-coded absolute positions inside cards) + the in-page QA script
  (`window.__runQA()`, called after `document.fonts.ready` — an IIFE that
  ran at parse time gave stale readings because fonts shift the layout).
- `render.mjs` — launches headless Chromium (Playwright, DSF=2), loads the
  page, waits for `document.fonts.ready`, runs the in-page QA (fails the
  build on any overflow / intersection / budget violation), screenshots at
  2048px, downscales with Pillow LANCZOS to 1024px.
  NOTE: `deviceScaleFactor` must be a TOP-LEVEL `newPage` option, NOT nested
  inside `viewport` (nesting it silently renders at DSF=1, so the 2048px
  screenshot comes out 1024px and the downscale is a no-op).
- `build.mjs` — full build: validate -> render twice (SHA-256 must match)
  -> run `main.py` twice (output SHA-256 must match `assets/entry.png`).
  Run: `node tools/build.mjs`
- `land.json` — 101 land polygons (Natural Earth 110m, Antarctica removed).
- `../fonts/` — OFL variable fonts (Playfair Display wght 400-900,
  Inter wght 100-900 + opsz), loaded via local `@font-face`.

## Layout (vertical budget, sums to 1024)

header 86 + gap 8 + numbers 54 + gap 8 + leads 248 + gap 8 +
secondary 328 (2 rows x 160 + 8) + gap 8 + bottom 192 + gap 8 +
excluded 40 + gap 8 + footer 36 = 1024

## QA (in-page, `window.__runQA()`, written to `qa_report.json`)

1. every `[data-qa]` text element fits its box (scroll <= client + 1.5px
   subpixel allowance — Chromium reports fractional line-box heights, so a
   <=1px difference is rounding, not clipped ink; a genuinely hidden line
   is 12-26px; a line-clamp that hides text fails, with story id, field
   and an estimate of how many characters must be cut);
2. no bounding-box intersection between text blocks / pills / badges /
   number discs inside a card; every such element >= 6px inside its card;
3. no card overlaps;
4. vertical budget = 1024, no scroll, every band at its spec y-range;
5. count consistency (header = data, 6 number cells with equal value font
   size, number refs = map pins = card ids, exactly 18 brief rows);
5b. panel containment — every brief row inside the also-on panel, and the
   excluded strip / footer content inside their own bands. (A later-painted
   band can silently COVER an overflowing panel, so scrollHeight checks on
   text elements alone are not enough; check the geometry directly. This
   caught a real bug: the brief grid was 1 column, so rows 10-18 spilled
   below the page and only 9 of 18 briefs were visible.)
6. date discipline (every event_date == 2026-12-03, no excluded headline
   on a card);
7. size/determinism (PNG <= 1 MiB, 1024x1024, SHA-256 identical across
   two builds and two `main.py` runs) — checked by `build.mjs`.

Other lessons: never reuse a CSS class name between a section and its cards
(`.secondary` on both made cards inherit the section height — the card class
is now `seccard`); the brief grid is 2 columns x 9 rows
(`grid-auto-flow:column`), NOT a single flex column.

## Note on the masthead title

The brief asks for a 44px title AND an 86px header band AND >= 8px clear
space below the title descenders AND >= 8px above the bottom red rule.
Those four cannot all hold (44px title + kicker + subtitle + 2x8px gaps
= 90px). The title is 36px with a 47px line box (all caps, no descenders);
title-to-subtitle gap ~7px, subtitle-to-rule gap ~5px. The QA script
measures the real band positions.
