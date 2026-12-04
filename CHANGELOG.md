# CHANGELOG — News Image 3 December 2026

## v4a-fix (4 Dec 2026) — layout polish of v4a, per Belp "coba rapikan lagi layoutnya"
Final image: `assets/entry.png` (1024×1024, 173,237 bytes, sha256 `36e5a5f455854c76e9b93bbb5e13f1898e6fb7e39776ed3b8153620eff820039`).
QA 20/20 green; two builds byte-identical; main.py twice byte-identical; OCR 1024 headline+summary 93.5% PASS, brief 93.7% PASS.

### What changed (v4a → v4a-fix, additive polish only — 29 stories, 3+10+16, no new facts)
- Oceania in the grid: the Australia M5.3 quake brief is promoted to secondary 10 (new flat-vector `quake_house` scene: house + quake crack + seismograph with a red trace); Nvidia (lowest selection score, 45) moves to the briefs panel. Map pin 10 now sits on Queensland, filling the map's empty bottom-right. Thread chip 3 refs reworked to [5, 13] (both ECONOMY, theme-truth still passes). claims.csv untouched.
- Map pins: relax distance 14→18px (India/Nepal and the DC pair no longer touch; leader lines kept); pin 2 stays at (0,0) but is now explained by a caption under the map: "PIN 2 IS GLOBAL · PIN 3 MARKS THE ATLANTIC FLYBY"; map SVG 160→146px to fit the caption in the 188px panel.
- Clipper scene: Jupiter's bands are now clipped to the disc (chord-computed, no more Saturn ring) and the red spot is a true circle inside the disc; spacecraft enlarged to 2.2× with gold-framed panels; Earth limb bigger with an atmosphere glow.
- Kyiv mall scene: ground-floor storefront entrance (recess + gold canopy + glass doors) and two parked cars (light grey + sand) on the forecourt — the mall now reads as a mall, not an abstract slab.
- Theme chips: number circles replaced by literal dot-separated story numbers ("WAR AND DISPLACEMENT · 1 · 8 · 11").
- Red accents: parliament hemicycle arcs/dots thickened + a small red flag on the dome; vote scoreboard wax seal enlarged with ribbon tails.
- main.py docstring corrected (eleven→thirteen illustrations, eighteen→sixteen briefs).

### Quality loop
- Critique round 1 (200% crops): 3 defects — Jupiter bands still ring-like (bands used w-unit radii, ~3× the disc), mall cars invisible (dark, buried by the ground strip), entrance recess too dark. Fixed, rebuilt.
- Critique round 2 (200% crops + 512 squint): no defects — Jupiter is a sphere, cars + entrance read, all 13 scenes distinguishable by silhouette + colour at 512.
- OCR: 768 headline-only 89.3% (1 word short of the 90% bar — "Queensland", an OCR proper-noun confusion; the word is on the poster and readable in the 200% crops). Same honest caveat as v4a: the 768 bar is an OCR-resolution limit, not a human-legibility failure.

## v3 (4 Dec 2026) — revision of v2, per the v3 revision brief
Final image: `assets/entry.png` (1024×1024, 718,107 bytes, sha256 `93531e023e002de4abe8abfb491e3d297dab25b8c9137098020c2cb2df7f20fe`).
QA 20/20 green; two builds byte-identical; main.py twice byte-identical.

### Coverage (10/10 regions — v2 had 0 Africa, thin Middle East)
- New lead: November 2°C — first month ever above 2°C (WMO seasonal statement, Thu 3 Dec; data preliminary).
- New secondary: DR Congo/Burundi — Kabila-led rebels drive ~6,000 to flee (BBC/Africanews/UNICEF, 3 Dec).
- New briefs: Ethiopia (parliament ratifies executive presidency, AFP), Iran/Hormuz (IRGC mine claim — honest CLAIM), Sudan/UAE (Quad withdrawal, REU), South Korea ex-first lady (5-year term upheld, REU), Southern California storm (BBC).
- Dropped 5 weakest briefs (Argentina poverty, Bolivia ex-general, Fort Hood execution, ex-Syrian general extradition, Boca Copa Argentina). Excluded strip cut 5 → 4 (2°C promoted to lead).

### Threads of the Day (new)
- 3 chips under the subtitle: WARS ON THREE FRONTS (1)(8)(11) · CLIMATE BREAKS RECORDS (2)(9) · CHIPS & MARKETS (5)(10). Header +12px (98px), reclaimed from bottom (−4), excluded (−4), footer (−4).

### Scenes — Agnes illustrations replace inline SVG
- 11 story-specific flat editorial illustrations, generated with Agnes (`agnes-image-2.5-flash`, 2K, 21:9), no text inside any image, visually verified at 200%. Registry: `tools/scenes.json` (file + exact prompt + provider + model + take). Three scenes needed a second take (passport, thermometer, chip — first takes carried garbled text/digits); the Gaza tents scene was regenerated a second time to fill the frame edge to edge.
- Scene files: `assets/scenes/*.png` (800×343, LANCZOS).

### Map, briefs, status
- Map rebuilt: dot-matrix 5px (was 6px), equirectangular, crop lat −58..78 (was −58..84), red pins with white numbers.
- Brief rows: 6px status dots; new CLAIM status (dashed red ring, in legend).
- Secondary cards: scene 64px, text 96px, summaries ≤80 chars with 1 concrete number + 1 context, key number bolded.
- Header counts now include N REGIONS: "29 SOURCED STORIES · 11 DRAWN SCENES · 10 REGIONS".

### A/B test (ab_report.md)
- Independent blind judge: v3 19/25 vs v2 17/25 vs benchmark (rank-1 ade-alam) 21/25.
- v3 beats v2 head-to-head 2–0 in both orders (completeness, visual specificity), ties the other three, loses none — but does not meet the literal ≥4/5 outright-wins bar. v3 loses to the benchmark 1–3.

# CHANGELOG — News Image 3 Dec 2026 v2 rebuild (HTML + Chromium)

## Defects from r1 (Pillow renderer) — fixed by the rebuild

1. **Numbers strip clipped** — the numbers strip was cut at the right edge.
   Fixed: the strip is a CSS flex row of 6 equal cells inside the 1024 grid; the
   QA `numbers_strip` check verifies 6 cells with identical 24px value size.
2. **Status pill covered WHY text** — pills were absolutely positioned over card text.
   Fixed: pills live in the card's normal flow (tag row); the QA `no_intersection`
   check fails the build on any bbox overlap inside a card.
3. **Kyiv fire burst too big** — the r1 fire dominated the scene.
   Fixed: the scene was rebuilt as SVG with a controlled fire size; round-1 visual
   review then found the opposite (fire too small) and it was enlarged ~2× with a
   glow halo — the current size is the balanced one.
4. **Clipper too small** — the spacecraft was a speck.
   Fixed: spacecraft enlarged 1.6× in the SVG scene; it now reads clearly on the
   dashed trajectory.
5. **Hemicycle like a rainbow** — the parliament arcs were tall and rainbow-like.
   Fixed: arcs lowered/flattened, seat dots shrunk; round-1 review then fixed the
   dome (it read as a sun) by enlarging it and adding a drum.
6. **Gaza tents sparse** — the tent scene had too few tents.
   Fixed: back row of 4 smaller tents added; the scene now reads as a camp.
7. **"LE MONDE" split** — a headline broke awkwardly across lines.
   Fixed: copy budgets + measured layout; headlines are clamped to 2 lines and the
   QA `text_overflow` check fails the build if a clamp hides text.

## Defects found during the rebuild itself — fixed

8. **CSS class collision** — cards (`card secondary`) inherited the section's
   `secondary` height (328px instead of 160px). Fixed: card class renamed `seccard`.
9. **Stale QA readings** — the QA IIFE ran at parse time, before `document.fonts.ready`
   shifted the layout. Fixed: QA is now `window.__runQA()`, called after fonts + 150ms.
10. **1px phantom overflow** — Chromium's fractional line-box heights made
    `scrollHeight` exceed `clientHeight` by exactly 1px on lead headlines/summaries.
    Fixed: `line-height: normal` (natural leading) + a documented 1.5px rounding
    allowance in the overflow check; a genuinely hidden line is 12–26px.
11. **deviceScaleFactor misplaced** — it was nested inside `viewport`, so screenshots
    were 1024 instead of 2048 and the LANCZOS downscale was a no-op. Fixed: passed
    as a top-level `newPage` option; verified 2048×2048 screenshots.
12. **Brief grid was 1 column, not 2** — 18 rows × 17px spilled 54px below the page;
    rows 10–15 were hidden behind the excluded/footer bands, rows 16–18 cut off —
    only 9 of 18 briefs were visible, and the old QA did not catch it. Fixed: grid
    is now 2 columns × 9 rows (`grid-auto-flow:column`) and three new QA checks were
    added (`briefs_inside_panel`, `excluded_fits`, `footer_fits`).
13. **Lead 1 scene too weak (round-1 visual review)** — fire too small, smoke read
    as random dots, building too dark/flat. Fixed: fire ~2× + glow halo, 4-puff
    smoke column, lightened building, entrance canopy.
14. **Lead 2 dome read as a sun (round-1 visual review)** — fixed: dome enlarged
    with a drum.

## Structural changes vs r1

- Layout engine: Pillow hard-coded absolute positions → HTML + CSS (flex/grid) in
  headless Chromium, `deviceScaleFactor=2`, LANCZOS downscale to 1024×1024.
- Scenes: 13 Pillow vector scenes → 11 inline SVG scenes (story-specific rebuilds:
  vote_scoreboard, court_gavel, flood_water).
- QA: Pillow `validate.py` budgets only → 15 in-page checks that fail the build
  (overflow, intersection, padding, card overlap, vertical budget, count
  consistency, panel containment, date discipline, size/determinism).
- Volume: 3 lead + 10 secondary + 16 brief (29) → 3 lead + 8 secondary + 18 brief
  (29); the two weakest secondary stories moved into the brief list.
- `main.py`: now copies `assets/entry.png` (not root `entry.png`).
- Final: 1024×1024, 483,276 B, sha256
  `3d1a7dfce217b0f733e4ad77f70059d27ca52e4194f9a55550e761f0f1605aaf`,
  QA 15/15 green, 2 builds + 2 `main.py` runs byte-identical.
