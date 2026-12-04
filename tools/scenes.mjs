/**
 * SVG scene library for the News Image 3 Dec 2026 v4 (HTML+Chromium).
 *
 * v4 replaces the v3 Agnes raster scenes with ONE flat editorial vector
 * style (see ../style.md): shared palette, shared 0.02 h-unit stroke
 * weight, light from top-left, 3-5 colours per scene, one red accent,
 * dominant subject >=45%, no text inside any scene. Scenes are drawn in
 * the card's own pixel box (lead 326x96, secondary 243x64); coordinates
 * are fractions of w/h, radii in h-units so circles stay circular.
 * Pure functions of (w, h): no randomness, no network, deterministic.
 *
 * Scene list (13, matching data/2026-12-03.json):
 *   leads: building_strike, thermometer_2c, satellite_planet
 *   secondary: parliament_hemicycle, bar_trend, vote_scoreboard,
 *   passport_stamp, storm_flood_tents, mountain_landslide, quake_house,
 *   congo_exodus, train_diplomacy, airplane_aid
 * The top strip is kept clear for the number disc (top-left) and the fact
 * badge (top-right 90x22px clear zone).
 *
 * renderScene(name, w, h) returns an inline <svg> filling a w x h box.
 */

const INK = "#0F1B3D";
const NAVY = "#1A2340";
const PAPER = "#F6F3EC";
const CREAM = "#EFE7D5";
const RED = "#A31621";
const GOLD = "#B8955A";
const BLUE = "#2E5A88";
const SLATE = "#4A5568";
const GREY = "#8A8F98";
const GREEN = "#2E7D5B";
const TEAL = "#2E7D7A";
const ORANGE = "#D96C2C";
const SAND = "#D9C9A8";
const DARK = "#141A2E";
const BURGUNDY = "#6B1426";
const BROWN = "#8A5A30";
const SKY = "#C7D3E0";

/** Fraction-space drawing helpers for a w x h box. */
function S(w, h) {
  const X = (f) => (f * w).toFixed(1);
  const Y = (f) => (f * h).toFixed(1);
  const R = (f) => (f * h).toFixed(1);
  const W = (f) => (f * w).toFixed(1);
  const H = (f) => (f * h).toFixed(1);
  return {
    rect: (fx, fy, fw, fh, fill, extra = "") =>
      `<rect x="${X(fx)}" y="${Y(fy)}" width="${W(fw)}" height="${H(fh)}" fill="${fill}" ${extra}/>`,
    circle: (fx, fy, fr, fill, extra = "") =>
      `<circle cx="${X(fx)}" cy="${Y(fy)}" r="${R(fr)}" fill="${fill}" ${extra}/>`,
    ellipse: (fx, fy, frx, fry, fill, extra = "") =>
      `<ellipse cx="${X(fx)}" cy="${Y(fy)}" rx="${W(frx)}" ry="${H(fry)}" fill="${fill}" ${extra}/>`,
    poly: (pts, fill, extra = "") =>
      `<polygon points="${pts.map(([fx, fy]) => X(fx) + "," + Y(fy)).join(" ")}" fill="${fill}" ${extra}/>`,
    line: (x1, y1, x2, y2, stroke, sw, extra = "") =>
      `<line x1="${X(x1)}" y1="${Y(y1)}" x2="${X(x2)}" y2="${Y(y2)}" stroke="${stroke}" stroke-width="${H(sw)}" ${extra}/>`,
    /** Stroked arc: centre (fx,fy), radii (frx of w, fry of h), angles in degrees,
     *  0 = 3 o'clock, increasing clockwise (screen coords). */
    arc: (fx, fy, frx, fry, a0, a1, stroke, sw) => {
      const cx = fx * w, cy = fy * h, rx = frx * w, ry = fry * h;
      const rad = (d) => (d * Math.PI) / 180;
      const pt = (a) => [cx + rx * Math.cos(rad(a)), cy + ry * Math.sin(rad(a))];
      let d = "";
      let cur = a0;
      while (cur < a1) {
        const nxt = Math.min(a1, cur + 85);
        const [x0, y0] = pt(cur);
        const [x1, y1] = pt(nxt);
        d += (d === "" ? `M ${x0.toFixed(1)} ${y0.toFixed(1)} ` : "") +
             `A ${rx.toFixed(1)} ${ry.toFixed(1)} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)} `;
        cur = nxt;
      }
      return `<path d="${d.trim()}" fill="none" stroke="${stroke}" stroke-width="${H(sw)}" stroke-linecap="round"/>`;
    },
    path: (d, fill, extra = "") => `<path d="${d}" fill="${fill}" ${extra}/>`,
  };
}

const scenes = {
  /* Lead 1 — Kyiv mall drone strike. Dusk sky, mall block with a DAMAGED
   * roof (broken gold roofline + scorch) under a BIG fire burst, a smoke
   * column, a drone on a dashed flight path, and a red fire truck with a
   * ladder at the base. The event itself, not an intact building. */
  building_strike(s, w, h) {
    let out = s.rect(0, 0, 1, 1, NAVY);
    // drone + dashed flight path (top-centre, clear of the badge zone)
    out += s.path(
      `M ${(0.08 * w).toFixed(1)} ${(0.34 * h).toFixed(1)} ` +
      `Q ${(0.22 * w).toFixed(1)} ${(0.06 * h).toFixed(1)} ${(0.40 * w).toFixed(1)} ${(0.16 * h).toFixed(1)}`,
      "none", `stroke="${GOLD}" stroke-width="${(0.018 * h).toFixed(1)}" stroke-dasharray="${(0.05 * h).toFixed(1)} ${(0.03 * h).toFixed(1)}"`);
    out += s.rect(0.385, 0.145, 0.035, 0.03, INK);
    out += s.rect(0.375, 0.135, 0.055, 0.012, GREY);
    out += s.circle(0.375, 0.135, 0.014, GREY);
    out += s.circle(0.43, 0.135, 0.014, GREY);
    out += s.line(0.4025, 0.175, 0.4025, 0.20, INK, 0.012);
    // mall block (lightened) + glass strip under the roof
    out += s.rect(0.06, 0.42, 0.88, 0.44, "#3D4A6E");
    out += s.rect(0.06, 0.42, 0.88, 0.06, "#4A5A80");
    // broken roofline: gold segments with a jagged gap where the fire is
    out += s.rect(0.06, 0.40, 0.52, 0.025, GOLD);
    out += s.rect(0.72, 0.40, 0.22, 0.025, GOLD);
    out += s.poly([[0.58, 0.40], [0.61, 0.44], [0.64, 0.40], [0.67, 0.44], [0.70, 0.40], [0.72, 0.42], [0.58, 0.42]], DARK);
    // scorch mark under the fire
    out += s.poly([[0.60, 0.42], [0.70, 0.42], [0.68, 0.52], [0.62, 0.52]], DARK, 'opacity="0.85"');
    // glass facade: vertical mullions + lit windows
    for (let i = 0; i < 11; i++) {
      const x = 0.09 + i * 0.075;
      out += s.line(x, 0.48, x, 0.84, "#2A3552", 0.012);
    }
    const lit = [[0.13, 0.55], [0.28, 0.62], [0.43, 0.55], [0.76, 0.57], [0.88, 0.64], [0.20, 0.72], [0.50, 0.72], [0.82, 0.72]];
    for (const [x, y] of lit) out += s.rect(x, y, 0.045, 0.09, GOLD, 'opacity="0.95"');
    // ground-floor storefront entrance (reads as a shopping mall, not a slab)
    out += s.rect(0.74, 0.72, 0.12, 0.14, "#2A3552");
    out += s.poly([[0.72, 0.72], [0.88, 0.72], [0.80, 0.65]], GOLD);
    out += s.rect(0.745, 0.74, 0.03, 0.12, PAPER, 'opacity="0.55"');
    out += s.rect(0.825, 0.74, 0.03, 0.12, PAPER, 'opacity="0.55"');
    out += s.rect(0.78, 0.74, 0.004, 0.12, PAPER);
    // BIG fire burst sitting ON the damaged roof (x ~0.65): glow halo first
    out += s.circle(0.65, 0.38, 0.15, ORANGE, 'opacity="0.35"');
    out += s.circle(0.65, 0.40, 0.11, ORANGE);
    out += s.circle(0.67, 0.36, 0.08, RED);
    out += s.circle(0.63, 0.36, 0.07, GOLD);
    out += s.poly([[0.65, 0.20], [0.70, 0.40], [0.60, 0.40]], ORANGE);
    out += s.poly([[0.65, 0.26], [0.68, 0.40], [0.62, 0.40]], GOLD);
    // orange glow strip on the roofline under the fire
    out += s.rect(0.58, 0.40, 0.14, 0.03, ORANGE, 'opacity="0.8"');
    // smoke column: big overlapping puffs rising left of the fire
    out += s.circle(0.58, 0.26, 0.06, GREY, 'opacity="0.9"');
    out += s.circle(0.54, 0.18, 0.052, GREY, 'opacity="0.78"');
    out += s.circle(0.50, 0.11, 0.042, GREY, 'opacity="0.62"');
    out += s.circle(0.47, 0.05, 0.032, GREY, 'opacity="0.48"');
    // fire truck at the base, ladder raised to the roof
    out += s.line(0.36, 0.80, 0.46, 0.56, GOLD, 0.02);
    out += s.line(0.38, 0.80, 0.48, 0.56, GOLD, 0.012);
    out += s.rect(0.28, 0.78, 0.16, 0.10, RED);
    out += s.rect(0.44, 0.80, 0.07, 0.08, PAPER);
    out += s.rect(0.455, 0.82, 0.04, 0.04, BLUE);
    out += s.circle(0.32, 0.88, 0.028, INK);
    out += s.circle(0.41, 0.88, 0.028, INK);
    out += s.circle(0.36, 0.76, 0.02, GOLD);
    // two parked cars on the forecourt (mall parking) — light bodies so they read on the dark facade,
    // parked between the fire truck and the entrance so the doors stay visible
    out += s.rect(0.53, 0.805, 0.10, 0.06, "#C8CCD4");
    out += s.rect(0.555, 0.775, 0.06, 0.03, "#C8CCD4");
    out += s.rect(0.56, 0.78, 0.04, 0.02, INK);
    out += s.circle(0.555, 0.865, 0.013, INK);
    out += s.circle(0.605, 0.865, 0.013, INK);
    out += s.rect(0.645, 0.805, 0.10, 0.06, SAND);
    out += s.rect(0.67, 0.775, 0.06, 0.03, SAND);
    out += s.rect(0.675, 0.78, 0.04, 0.02, INK);
    out += s.circle(0.67, 0.865, 0.013, INK);
    out += s.circle(0.72, 0.865, 0.013, INK);
    // ground
    out += s.rect(0, 0.88, 1, 0.12, DARK);
    out += s.line(0, 0.88, 1, 0.88, GOLD, 0.012);
    return out;
  },

  /* Lead 2 — November past 2°C. Oversized thermometer on cream: mercury
   * (RED) risen past a dashed INK threshold line, tick marks, GOLD sun,
   * orange heat waves. The badge carries the number; no digits in the art. */
  thermometer_2c(s, w, h) {
    let out = s.rect(0, 0, 1, 1, CREAM);
    // GOLD sun, top-centre (clear of disc + badge zones)
    out += s.circle(0.52, 0.16, 0.075, GOLD);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const x1 = 0.52 + 0.095 * Math.cos(a), y1 = 0.16 + 0.095 * Math.sin(a) * (w / h) * 0.32;
      const x2 = 0.52 + 0.125 * Math.cos(a), y2 = 0.16 + 0.125 * Math.sin(a) * (w / h) * 0.32;
      out += s.line(x1, y1, x2, y2, GOLD, 0.015);
    }
    // heat waves, right side
    for (const [x, y0] of [[0.78, 0.30], [0.85, 0.45], [0.78, 0.60]]) {
      out += s.path(
        `M ${(x * w).toFixed(1)} ${(y0 * h).toFixed(1)} ` +
        `q ${(0.03 * w).toFixed(1)} ${(-0.06 * h).toFixed(1)} 0 ${(-0.12 * h).toFixed(1)} ` +
        `q ${(-0.03 * w).toFixed(1)} ${(-0.06 * h).toFixed(1)} 0 ${(-0.12 * h).toFixed(1)}`,
        "none", `stroke="${ORANGE}" stroke-width="${(0.018 * h).toFixed(1)}" stroke-linecap="round"`);
    }
    // thermometer tube + bulb (centre-left, dominant subject)
    out += s.rect(0.30, 0.14, 0.10, 0.62, PAPER, `stroke="${INK}" stroke-width="${(0.02 * h).toFixed(1)}"`);
    out += s.circle(0.35, 0.80, 0.11, RED);
    out += s.circle(0.35, 0.80, 0.075, "#C03A45");
    out += s.rect(0.325, 0.30, 0.05, 0.46, RED);
    out += s.circle(0.35, 0.30, 0.025, RED);
    // dashed threshold line across the tube (the 2° mark) + ticks
    out += s.line(0.28, 0.38, 0.42, 0.38, INK, 0.02, 'stroke-dasharray="4 3"');
    out += s.line(0.42, 0.38, 0.48, 0.38, INK, 0.015);
    for (const y of [0.50, 0.62, 0.74]) {
      out += s.line(0.40, y, 0.46, y, SLATE, 0.015);
    }
    // ground line
    out += s.line(0.06, 0.90, 0.94, 0.90, INK, 0.02);
    return out;
  },

  /* Lead 3 — Europa Clipper flyby. Dark space, big Jupiter with 3 bands +
   * red spot, spacecraft 1.6x larger on a gentle arc trajectory. */
  satellite_planet(s, w, h) {
    let out = s.rect(0, 0, 1, 1, "#0B1230");
    // stars
    const stars = [[0.08, 0.18], [0.16, 0.45], [0.24, 0.12], [0.36, 0.30], [0.52, 0.14], [0.62, 0.38], [0.88, 0.16], [0.94, 0.45], [0.45, 0.55]];
    for (const [x, y] of stars) out += s.circle(x, y, 0.012, "#FFFFFF", 'opacity="0.85"');
    // Jupiter, right side — smaller, bands clipped to the disc (no Saturn ring)
    const jx = 0.82, jy = 0.60, jr = 0.26;
    out += s.circle(jx, jy, jr, "#D9A05B");
    const band = (dy, fry, col) => {
      const chord = Math.sqrt(Math.max(0, jr * jr - dy * dy)) * (h / w); // half-width in w-units
      out += s.ellipse(jx, jy + dy, chord, fry, col);
    };
    band(-0.16, 0.03, "#E8C08A");
    band(-0.07, 0.045, "#B97E3E");
    band(0.03, 0.045, "#E8C08A");
    band(0.11, 0.035, "#B97E3E");
    out += s.circle(0.88, 0.66, 0.045, RED); // red spot, a true circle inside the disc
    // gentle arc trajectory (no sine wave)
    out += s.path(
      `M ${(0.06 * w).toFixed(1)} ${(0.88 * h).toFixed(1)} ` +
      `Q ${(0.30 * w).toFixed(1)} ${(0.30 * h).toFixed(1)} ${(0.58 * w).toFixed(1)} ${(0.52 * h).toFixed(1)}`,
      "none", `stroke="${GOLD}" stroke-width="${(0.02 * h).toFixed(1)}" stroke-dasharray="${(0.05 * h).toFixed(1)} ${(0.03 * h).toFixed(1)}"`);
    // spacecraft, 2.2x larger (the hero, not the planet): body + long gold-framed panels + dish
    const bx = 0.34, by = 0.50;
    out += s.poly([[bx - 0.03, by - 0.08], [bx + 0.06, by], [bx - 0.03, by + 0.08], [bx - 0.08, by + 0.04], [bx - 0.08, by - 0.04]], "#C8CCD4");
    out += s.rect(bx - 0.20, by - 0.035, 0.13, 0.07, GOLD);
    out += s.rect(bx - 0.195, by - 0.028, 0.12, 0.056, BLUE);
    out += s.rect(bx + 0.06, by - 0.035, 0.13, 0.07, GOLD);
    out += s.rect(bx + 0.065, by - 0.028, 0.12, 0.056, BLUE);
    out += s.circle(bx + 0.015, by - 0.065, 0.032, GOLD);
    // Earth limb bottom-left (departure point) — bigger, with atmosphere glow
    out += s.ellipse(0.08, 1.04, 0.22, 0.13, BLUE);
    out += s.ellipse(0.08, 0.99, 0.18, 0.08, TEAL);
    out += s.arc(0.08, 1.00, 0.20, 0.11, 200, 340, SKY, 0.012);
    return out;
  },

  /* Secondary 4 — India parliament. Cream paper, flat hemicycle arcs +
   * colonnade base + small central dome. Arcs are low and flat; seat dots
   * small. */
  parliament_hemicycle(s, w, h) {
    let out = s.rect(0, 0, 1, 1, CREAM);
    // colonnade base
    out += s.rect(0.08, 0.78, 0.84, 0.22, INK);
    for (let i = 0; i < 9; i++) {
      const x = 0.12 + i * 0.095;
      out += s.rect(x, 0.80, 0.028, 0.20, PAPER);
    }
    out += s.rect(0.08, 0.76, 0.84, 0.03, GOLD);
    // central dome above the base, on a drum so it reads as a dome, not a sun
    out += s.rect(0.45, 0.72, 0.10, 0.045, GOLD);
    out += s.path(
      `M ${(0.425 * w).toFixed(1)} ${(0.72 * h).toFixed(1)} ` +
      `A ${(0.075 * w).toFixed(1)} ${(0.18 * h).toFixed(1)} 0 0 1 ${(0.575 * w).toFixed(1)} ${(0.72 * h).toFixed(1)} Z`,
      GOLD);
    out += s.rect(0.495, 0.545, 0.01, 0.05, GOLD);
    // three flat hemicycle arcs (seat rows) — thicker so the red outer row reads at 64px
    const rows = [
      { rx: 0.42, ry: 0.30, col: RED, dots: 9 },
      { rx: 0.34, ry: 0.23, col: BLUE, dots: 8 },
      { rx: 0.26, ry: 0.16, col: GOLD, dots: 7 },
    ];
    for (const row of rows) {
      out += s.arc(0.5, 0.78, row.rx, row.ry, 180, 360, row.col, 0.03);
      for (let i = 0; i < row.dots; i++) {
        const a = 195 + (i * 150) / (row.dots - 1);
        const rad = (a * Math.PI) / 180;
        const cx = 0.5 + row.rx * Math.cos(rad);
        const cy = 0.78 + row.ry * Math.sin(rad);
        out += s.circle(cx, cy, 0.02, row.col);
      }
    }
    // red flag on the dome (the red accent, visible at 64px) — drawn last so it sits over the arcs
    out += s.rect(0.497, 0.44, 0.006, 0.11, INK);
    out += s.poly([[0.503, 0.445], [0.555, 0.468], [0.503, 0.49]], RED);
    return out;
  },

  /* Secondary 5 — US jobless claims. Cream paper, descending bars, red
   * trend line, baseline. Last bar (lowest) in red. */
  bar_trend(s, w, h) {
    let out = s.rect(0, 0, 1, 1, CREAM);
    const bars = [0.62, 0.52, 0.44, 0.36, 0.26];
    for (let i = 0; i < bars.length; i++) {
      const x = 0.10 + i * 0.17;
      const bh = bars[i];
      out += s.rect(x, 0.82 - bh, 0.11, bh, i === bars.length - 1 ? RED : BLUE);
    }
    out += s.line(0.06, 0.82, 0.94, 0.82, INK, 0.02);
    // red trend line over bar tops
    const tops = bars.map((bh, i) => [0.10 + i * 0.17 + 0.055, 0.82 - bh - 0.06]);
    out += s.path("M " + tops.map(([x, y]) => `${(x * w).toFixed(1)} ${(y * h).toFixed(1)}`).join(" L "),
      "none", `stroke="${RED}" stroke-width="${(0.025 * h).toFixed(1)}"`);
    out += s.circle(tops[4][0], tops[4][1], 0.03, RED);
    // small down arrow at the end
    out += s.poly([[0.88, 0.30], [0.92, 0.38], [0.86, 0.36]], RED);
    return out;
  },

  /* Secondary 6 — Epstein files bill. Capitol dome (left) + sealed
   * document with vote check (right). */
  vote_scoreboard(s, w, h) {
    let out = s.rect(0, 0, 1, 1, NAVY);
    // Capitol dome, left-centre
    out += s.path(
      `M ${(0.10 * w).toFixed(1)} ${(0.82 * h).toFixed(1)} ` +
      `L ${(0.10 * w).toFixed(1)} ${(0.62 * h).toFixed(1)} ` +
      `L ${(0.44 * w).toFixed(1)} ${(0.62 * h).toFixed(1)} ` +
      `L ${(0.44 * w).toFixed(1)} ${(0.82 * h).toFixed(1)} Z`,
      CREAM);
    out += s.path(
      `M ${(0.16 * w).toFixed(1)} ${(0.62 * h).toFixed(1)} ` +
      `A ${(0.11 * w).toFixed(1)} ${(0.24 * h).toFixed(1)} 0 0 1 ${(0.38 * w).toFixed(1)} ${(0.62 * h).toFixed(1)} Z`,
      CREAM);
    out += s.rect(0.26, 0.30, 0.02, 0.10, CREAM);
    out += s.circle(0.27, 0.28, 0.025, GOLD);
    for (let i = 0; i < 5; i++) {
      const x = 0.13 + i * 0.06;
      out += s.rect(x, 0.66, 0.02, 0.16, NAVY);
    }
    out += s.rect(0.08, 0.82, 0.38, 0.06, GOLD);
    // sealed document, right, below the badge zone
    out += s.rect(0.58, 0.40, 0.32, 0.48, PAPER);
    out += s.poly([[0.90, 0.40], [0.90, 0.52], [0.82, 0.40]], "#D8D2C4"); // folded corner
    out += s.line(0.62, 0.50, 0.86, 0.50, SLATE, 0.02);
    out += s.line(0.62, 0.60, 0.86, 0.60, SLATE, 0.02);
    out += s.line(0.62, 0.70, 0.78, 0.70, SLATE, 0.02);
    // red wax seal (the red accent) — larger, with ribbon tails
    out += s.circle(0.66, 0.79, 0.07, RED);
    out += s.circle(0.66, 0.79, 0.045, "#C03A45");
    out += s.poly([[0.62, 0.84], [0.66, 0.84], [0.64, 0.93]], RED);
    out += s.poly([[0.66, 0.84], [0.70, 0.84], [0.68, 0.93]], RED);
    // green vote check over the document
    out += s.path(
      `M ${(0.74 * w).toFixed(1)} ${(0.82 * h).toFixed(1)} ` +
      `L ${(0.79 * w).toFixed(1)} ${(0.88 * h).toFixed(1)} ` +
      `L ${(0.88 * w).toFixed(1)} ${(0.72 * h).toFixed(1)}`,
      "none", `stroke="${GREEN}" stroke-width="${(0.045 * h).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"`);
    return out;
  },

  /* Secondary 7 — EU visa curbs. Burgundy passport with gold emblem +
   * big red circular stamp. A second passport fanned behind fills the
   * left side (v3's passport scene was sparse there). */
  passport_stamp(s, w, h) {
    let out = s.rect(0, 0, 1, 1, NAVY);
    // second passport, fanned behind, darker
    out += s.path(
      `M ${(0.04 * w).toFixed(1)} ${(0.34 * h).toFixed(1)} ` +
      `L ${(0.30 * w).toFixed(1)} ${(0.24 * h).toFixed(1)} ` +
      `L ${(0.36 * w).toFixed(1)} ${(0.84 * h).toFixed(1)} ` +
      `L ${(0.10 * w).toFixed(1)} ${(0.92 * h).toFixed(1)} Z`,
      "#4A0E1B");
    // main passport, slightly rotated
    out += s.path(
      `M ${(0.10 * w).toFixed(1)} ${(0.28 * h).toFixed(1)} ` +
      `L ${(0.44 * w).toFixed(1)} ${(0.20 * h).toFixed(1)} ` +
      `L ${(0.50 * w).toFixed(1)} ${(0.80 * h).toFixed(1)} ` +
      `L ${(0.16 * w).toFixed(1)} ${(0.88 * h).toFixed(1)} Z`,
      BURGUNDY);
    out += s.circle(0.30, 0.52, 0.11, GOLD, 'opacity="0.9"');
    out += s.circle(0.30, 0.52, 0.07, BURGUNDY);
    out += s.circle(0.30, 0.52, 0.035, GOLD);
    out += s.line(0.20, 0.72, 0.40, 0.68, GOLD, 0.015);
    out += s.line(0.22, 0.78, 0.38, 0.74, GOLD, 0.015);
    // red stamp circle, right, below the badge zone
    out += s.circle(0.72, 0.62, 0.20, "none", `stroke="${RED}" stroke-width="${(0.035 * h).toFixed(1)}"`);
    out += s.circle(0.72, 0.62, 0.14, "none", `stroke="${RED}" stroke-width="${(0.02 * h).toFixed(1)}"`);
    out += s.path(
      `M ${(0.64 * w).toFixed(1)} ${(0.62 * h).toFixed(1)} ` +
      `L ${(0.70 * w).toFixed(1)} ${(0.70 * h).toFixed(1)} ` +
      `L ${(0.80 * w).toFixed(1)} ${(0.52 * h).toFixed(1)}`,
      "none", `stroke="${RED}" stroke-width="${(0.04 * h).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"`);
    return out;
  },

  /* Secondary 8 — Gaza tent camps flood. Back row of 4 small tents +
   * front row of 3 bigger tents, water line, rain streaks, red flag. */
  storm_flood_tents(s, w, h) {
    let out = s.rect(0, 0, 1, 1, "#5A6B7F");
    // rain streaks (diagonal, thin; kept out of the top-right badge zone)
    const rain = [[0.08, 0.10], [0.18, 0.22], [0.30, 0.08], [0.40, 0.20], [0.52, 0.10], [0.60, 0.24], [0.12, 0.38], [0.34, 0.34], [0.48, 0.42]];
    for (const [x, y] of rain) out += s.line(x, y, x - 0.02, y + 0.10, "#C8D4E0", 0.012, 'opacity="0.7"');
    // back row: 4 small tents
    for (let i = 0; i < 4; i++) {
      const x = 0.06 + i * 0.22;
      out += s.poly([[x, 0.52], [x + 0.07, 0.36], [x + 0.14, 0.52]], "#8A94A6");
    }
    // front row: 3 bigger tents
    const tents = [[0.08, SAND], [0.38, "#E8DCC0"], [0.68, SAND]];
    for (const [x, col] of tents) {
      out += s.poly([[x, 0.78], [x + 0.11, 0.52], [x + 0.22, 0.78]], col);
      out += s.poly([[x + 0.09, 0.78], [x + 0.11, 0.66], [x + 0.13, 0.78]], "#3A2E22");
    }
    // red accent tent flag
    out += s.poly([[0.49, 0.52], [0.49, 0.40], [0.56, 0.44], [0.49, 0.48]], RED);
    // flood water
    out += s.rect(0, 0.78, 1, 0.22, BLUE, 'opacity="0.9"');
    out += s.line(0, 0.78, 1, 0.78, "#7FB0D8", 0.015);
    out += s.line(0.15, 0.86, 0.35, 0.86, "#7FB0D8", 0.012, 'opacity="0.7"');
    out += s.line(0.55, 0.90, 0.80, 0.90, "#7FB0D8", 0.012, 'opacity="0.7"');
    return out;
  },

  /* Secondary 9 — Nepal landslide. Two mountains, brown landslide scar,
   * small houses at the base, red marker on the scar. No tiny glyphs. */
  mountain_landslide(s, w, h) {
    let out = s.rect(0, 0, 1, 1, SKY);
    // mountains
    out += s.poly([[0.02, 0.86], [0.30, 0.24], [0.58, 0.86]], "#5A6B7F");
    out += s.poly([[0.30, 0.24], [0.36, 0.34], [0.28, 0.34]], "#FFFFFF");
    out += s.poly([[0.48, 0.86], [0.72, 0.38], [0.96, 0.86]], "#7A8A9E");
    out += s.poly([[0.72, 0.38], [0.76, 0.46], [0.68, 0.46]], "#FFFFFF");
    // landslide scar: brown diagonal band down the big mountain
    out += s.poly([[0.26, 0.32], [0.34, 0.32], [0.22, 0.86], [0.14, 0.86]], BROWN);
    out += s.poly([[0.30, 0.40], [0.34, 0.44], [0.30, 0.52], [0.26, 0.48]], "#6B4226");
    // red marker on the scar
    out += s.circle(0.24, 0.58, 0.03, RED);
    // houses at the base
    out += s.rect(0.60, 0.76, 0.10, 0.10, SAND);
    out += s.poly([[0.59, 0.76], [0.65, 0.68], [0.71, 0.76]], RED);
    out += s.rect(0.76, 0.78, 0.09, 0.08, CREAM);
    out += s.poly([[0.75, 0.78], [0.805, 0.71], [0.86, 0.78]], SLATE);
    // ground
    out += s.rect(0, 0.86, 1, 0.14, "#4A5568");
    return out;
  },

  /* Secondary 10 — Queensland quake. House with a quake crack +
   * seismograph panel (red zigzag trace = the red accent). */
  quake_house(s, w, h) {
    let out = s.rect(0, 0, 1, 1, SKY);
    // ground
    out += s.rect(0, 0.80, 1, 0.20, SLATE);
    // house: walls + slate roof + door + windows
    out += s.rect(0.12, 0.48, 0.30, 0.32, SAND);
    out += s.poly([[0.08, 0.48], [0.27, 0.26], [0.46, 0.48]], SLATE);
    out += s.rect(0.24, 0.62, 0.06, 0.18, INK);
    out += s.rect(0.16, 0.54, 0.06, 0.06, PAPER);
    out += s.rect(0.34, 0.54, 0.06, 0.06, PAPER);
    // quake crack down the wall
    out += s.path(
      `M ${(0.19 * w).toFixed(1)} ${(0.50 * h).toFixed(1)} ` +
      `L ${(0.21 * w).toFixed(1)} ${(0.58 * h).toFixed(1)} ` +
      `L ${(0.18 * w).toFixed(1)} ${(0.64 * h).toFixed(1)} ` +
      `L ${(0.21 * w).toFixed(1)} ${(0.72 * h).toFixed(1)}`,
      "none", `stroke="${INK}" stroke-width="${(0.012 * h).toFixed(1)}"`);
    // seismograph panel (right): paper on an ink border, red zigzag trace
    out += s.rect(0.575, 0.365, 0.35, 0.41, INK);
    out += s.rect(0.58, 0.37, 0.34, 0.40, PAPER);
    out += s.path(
      `M ${(0.60 * w).toFixed(1)} ${(0.57 * h).toFixed(1)} ` +
      `L ${(0.64 * w).toFixed(1)} ${(0.49 * h).toFixed(1)} ` +
      `L ${(0.68 * w).toFixed(1)} ${(0.63 * h).toFixed(1)} ` +
      `L ${(0.72 * w).toFixed(1)} ${(0.51 * h).toFixed(1)} ` +
      `L ${(0.76 * w).toFixed(1)} ${(0.61 * h).toFixed(1)} ` +
      `L ${(0.80 * w).toFixed(1)} ${(0.53 * h).toFixed(1)} ` +
      `L ${(0.84 * w).toFixed(1)} ${(0.59 * h).toFixed(1)} ` +
      `L ${(0.88 * w).toFixed(1)} ${(0.55 * h).toFixed(1)}`,
      "none", `stroke="${RED}" stroke-width="${(0.025 * h).toFixed(1)}" stroke-linejoin="round"`);
    return out;
  },

  /* Secondary 10 — Nvidia chips. Dark navy, chip with pins, circuit
   * traces, one red node (the diversion point). */
  chip_circuit(s, w, h) {
    let out = s.rect(0, 0, 1, 1, "#0B1230");
    // circuit traces (right-angle polylines)
    const traces = [
      "M 0.06 0.30 L 0.30 0.30 L 0.30 0.44",
      "M 0.06 0.62 L 0.26 0.62 L 0.26 0.52",
      "M 0.94 0.28 L 0.72 0.28 L 0.72 0.42",
      "M 0.94 0.66 L 0.74 0.66 L 0.74 0.56",
      "M 0.50 0.08 L 0.50 0.26",
      "M 0.50 0.92 L 0.50 0.74",
    ];
    for (const d of traces) {
      const dd = d.replace(/([\d.]+) ([\d.]+)/g, (m, a, b) => `${(parseFloat(a) * w).toFixed(1)} ${(parseFloat(b) * h).toFixed(1)}`);
      out += `<path d="${dd}" fill="none" stroke="${TEAL}" stroke-width="${(0.018 * h).toFixed(1)}"/>`;
    }
    // trace end nodes
    for (const [x, y] of [[0.06, 0.30], [0.06, 0.62], [0.94, 0.28], [0.94, 0.66], [0.50, 0.08], [0.50, 0.92]]) {
      out += s.circle(x, y, 0.025, TEAL);
    }
    // chip
    out += s.rect(0.34, 0.30, 0.32, 0.40, "#2E5A88");
    out += s.rect(0.38, 0.36, 0.24, 0.28, "#1A2340");
    out += s.rect(0.44, 0.44, 0.12, 0.12, GOLD);
    // pins on four sides
    for (let i = 0; i < 4; i++) {
      const y = 0.34 + i * 0.09;
      out += s.rect(0.30, y, 0.04, 0.03, "#C8CCD4");
      out += s.rect(0.66, y, 0.04, 0.03, "#C8CCD4");
    }
    for (let i = 0; i < 4; i++) {
      const x = 0.38 + i * 0.09;
      out += s.rect(x, 0.26, 0.03, 0.04, "#C8CCD4");
      out += s.rect(x, 0.70, 0.03, 0.04, "#C8CCD4");
    }
    // red diversion node on a trace junction
    out += s.circle(0.30, 0.44, 0.04, RED);
    out += s.circle(0.30, 0.44, 0.02, "#FF6B6B");
    return out;
  },

  /* Secondary 11 — Congo exodus. Dusty road, a column of small faceless
   * figures with bundles walking toward the horizon, an acacia tree, a
   * pale sun. Dignified, non-graphic: no casualties, no distress poses. */
  congo_exodus(s, w, h) {
    let out = s.rect(0, 0, 1, 1, CREAM);
    // pale sun, top-centre (clear of disc + badge zones)
    out += s.circle(0.50, 0.14, 0.05, GOLD, 'opacity="0.9"');
    // distant hills
    out += s.poly([[0.00, 0.58], [0.22, 0.44], [0.44, 0.58]], "#C9B892");
    out += s.poly([[0.56, 0.58], [0.76, 0.46], [0.98, 0.58]], "#C9B892");
    // dusty road: diagonal band from bottom-left to the horizon
    out += s.poly([[0.00, 0.92], [0.42, 0.58], [0.58, 0.58], [0.30, 0.92]], SAND);
    out += s.line(0.15, 0.92, 0.46, 0.58, "#B89A6B", 0.015);
    // acacia tree, right
    out += s.rect(0.82, 0.42, 0.025, 0.30, "#5A4226");
    out += s.ellipse(0.83, 0.40, 0.13, 0.045, TEAL);
    out += s.ellipse(0.80, 0.36, 0.09, 0.035, GREEN);
    // walking column: 4 figures, large enough to read at 64px — each a
    // head circle + trapezoid body + a bundle on the head, walking the road
    const figures = [
      [0.44, 0.62, 0.05, "#3A2E22"],
      [0.36, 0.70, 0.062, INK],
      [0.26, 0.79, 0.075, SLATE],
      [0.14, 0.88, 0.09, "#3A2E22"],
    ];
    for (const [x, y, r, col] of figures) {
      out += s.circle(x, y - r * 1.9, r * 0.62, col);
      out += s.poly([[x - r * 0.9, y], [x - r * 0.55, y - r * 1.5], [x + r * 0.55, y - r * 1.5], [x + r * 0.9, y]], col);
      out += s.rect(x - r * 0.45, y - r * 2.6, r * 0.9, r * 0.35, GOLD);
    }
    // red bundle accent on the nearest figure
    out += s.rect(0.14 - 0.04, 0.88 - 0.09 * 2.6, 0.08, 0.09 * 0.35, RED);
    // ground
    out += s.rect(0, 0.92, 1, 0.08, "#B89A6B");
    return out;
  },

  /* Secondary 12 — Kim's China visit. Armoured train, side view: teal
   * locomotive with red stripe + gold headlight + red flag, two carriages,
   * gold tracks. The train is the visit itself (Kim travels by rail). */
  train_diplomacy(s, w, h) {
    let out = s.rect(0, 0, 1, 1, NAVY);
    // stars (kept left of the badge zone)
    for (const [x, y] of [[0.15, 0.15], [0.30, 0.10], [0.45, 0.16]]) {
      out += s.circle(x, y, 0.012, "#FFFFFF", 'opacity="0.8"');
    }
    // ground + tracks
    out += s.rect(0, 0.72, 1, 0.28, DARK);
    out += s.line(0, 0.74, 1, 0.74, GOLD, 0.015);
    out += s.line(0, 0.82, 1, 0.82, GOLD, 0.015);
    for (let i = 0; i < 11; i++) {
      out += s.rect(0.05 + i * 0.09, 0.74, 0.02, 0.08, "#3D4A6E");
    }
    // locomotive (dominant, left)
    out += s.rect(0.06, 0.34, 0.30, 0.38, TEAL);
    out += s.poly([[0.06, 0.34], [0.12, 0.26], [0.30, 0.26], [0.36, 0.34]], TEAL);
    out += s.rect(0.10, 0.40, 0.12, 0.12, PAPER);
    out += s.rect(0.24, 0.40, 0.08, 0.12, PAPER);
    out += s.rect(0.06, 0.58, 0.30, 0.05, RED);
    out += s.circle(0.33, 0.66, 0.025, GOLD);
    out += s.line(0.18, 0.26, 0.18, 0.16, INK, 0.015);
    out += s.poly([[0.18, 0.16], [0.18, 0.24], [0.25, 0.20]], RED);
    // carriages
    out += s.rect(0.40, 0.38, 0.26, 0.34, SLATE);
    for (const x of [0.43, 0.51, 0.59]) out += s.rect(x, 0.44, 0.05, 0.10, PAPER);
    out += s.rect(0.40, 0.62, 0.26, 0.04, GOLD);
    out += s.rect(0.70, 0.42, 0.22, 0.30, "#5A6B7F");
    for (const x of [0.73, 0.81]) out += s.rect(x, 0.48, 0.05, 0.09, PAPER);
    out += s.rect(0.70, 0.64, 0.22, 0.03, GOLD);
    return out;
  },

  /* Secondary 13 — Brazil airline aid. Airplane in flight, side view:
   * blue fuselage with gold stripe, red tail fin, slate wing, paper
   * windows, gold sun, white clouds. */
  airplane_aid(s, w, h) {
    let out = s.rect(0, 0, 1, 1, SKY);
    // gold sun, top-centre (clear of disc + badge zones)
    out += s.circle(0.50, 0.14, 0.05, GOLD);
    // clouds
    out += s.ellipse(0.22, 0.24, 0.10, 0.035, "#FFFFFF", 'opacity="0.9"');
    out += s.ellipse(0.28, 0.28, 0.07, 0.03, "#FFFFFF", 'opacity="0.9"');
    out += s.ellipse(0.72, 0.78, 0.10, 0.035, "#FFFFFF", 'opacity="0.9"');
    // fuselage + nose cone
    out += s.ellipse(0.50, 0.55, 0.36, 0.09, BLUE);
    out += s.poly([[0.82, 0.55], [0.90, 0.50], [0.90, 0.60]], BLUE);
    // red tail fin (left, up)
    out += s.poly([[0.16, 0.55], [0.10, 0.28], [0.18, 0.28], [0.24, 0.55]], RED);
    // wing (down)
    out += s.poly([[0.44, 0.60], [0.52, 0.86], [0.60, 0.60]], SLATE);
    // windows + cockpit
    for (const x of [0.30, 0.40, 0.50, 0.60, 0.70]) out += s.circle(x, 0.53, 0.018, PAPER);
    out += s.poly([[0.78, 0.50], [0.84, 0.50], [0.86, 0.55], [0.78, 0.55]], PAPER);
    // gold stripe along the fuselage + contrail
    out += s.ellipse(0.50, 0.60, 0.34, 0.02, GOLD);
    out += s.line(0.02, 0.58, 0.12, 0.58, "#FFFFFF", 0.012, 'opacity="0.7"');
    return out;
  },
};

/** Render a scene as an inline SVG string filling a w x h box. */
export function renderScene(name, w, h) {
  const fn = scenes[name];
  if (!fn) throw new Error(`unknown scene: ${name}`);
  const helper = S(w, h);
  const inner = fn(helper, w, h);
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
}

/** List all registered scene names (used by the validator smoke test). */
export function sceneNames() {
  return Object.keys(scenes);
}
