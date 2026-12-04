/**
 * SVG scene library for the News Image 3 Dec 2026 rebuild (HTML+Chromium).
 *
 * Every scene is drawn in the card's own pixel box (w x h at 1024 scale),
 * coordinates given as fractions of w / h, radii in h-units so circles stay
 * circular. Flat vector style, 3-5 colours, one focal element >=40% of the
 * area, one red accent. The top strip is kept clear for the number disc
 * (top-left) and the fact badge (top-right 90x22px clear zone).
 *
 * Fixes carried over from the r1 Pillow critique (build report §5):
 *  - building_strike: no sun/cloud, smaller fire burst, 3 small smoke puffs
 *  - parliament_hemicycle: lower, flatter arcs, smaller seat dots
 *  - satellite_planet: spacecraft 1.6x larger, gentle arc trajectory,
 *    Jupiter bigger with 3 bands + red spot
 *  - storm_flood_tents: back row of 4 smaller tents, more rain
 * Rebuilt story-specific (brief Step 6):
 *  - vote_scoreboard: Capitol dome + sealed document + vote check
 *  - court_gavel: courthouse facade + gavel + gift box (luxury-gift motif)
 *  - flood_water: houses half-submerged, readable at 60px height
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
     *  0 = 3 o'clock, increasing clockwise (screen coords, like Pillow). */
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
    text: (fx, fy, size, fill, str, extra = "") =>
      `<text x="${X(fx)}" y="${Y(fy)}" font-family="Inter, sans-serif" font-size="${H(size)}" font-weight="700" fill="${fill}" text-anchor="middle" ${extra}>${str}</text>`,
  };
}

const scenes = {
  /* Lead 1 — Kyiv mall drone strike. Dusk sky, mall block, BIG fire burst
   * on the roof right-of-centre with a glow halo, four rising smoke puffs.
   * Building lightened so it reads as a structure, not a void. No sun,
   * no cloud. Badge clear zone (top-right) and number-disc zone (top-left)
   * kept empty. */
  building_strike(s, w, h) {
    let out = s.rect(0, 0, 1, 1, NAVY);
    // mall block (lightened) + glass strip under the roof
    out += s.rect(0.06, 0.42, 0.88, 0.44, "#3D4A6E");
    out += s.rect(0.06, 0.42, 0.88, 0.06, "#4A5A80");
    out += s.rect(0.06, 0.40, 0.88, 0.025, GOLD); // roof line
    // glass facade: vertical mullions + lit windows
    for (let i = 0; i < 11; i++) {
      const x = 0.09 + i * 0.075;
      out += s.line(x, 0.48, x, 0.84, "#2A3552", 0.012);
    }
    const lit = [[0.13, 0.55], [0.28, 0.62], [0.43, 0.55], [0.58, 0.63], [0.76, 0.57], [0.88, 0.64], [0.20, 0.72], [0.50, 0.72], [0.82, 0.72]];
    for (const [x, y] of lit) out += s.rect(x, y, 0.045, 0.09, GOLD, 'opacity="0.95"');
    // entrance canopy at the base, left-of-centre
    out += s.rect(0.30, 0.78, 0.22, 0.08, "#1A2340");
    out += s.rect(0.30, 0.76, 0.22, 0.02, GOLD);
    // BIG fire burst on the roof, right-of-centre (x ~0.68): glow halo first
    out += s.circle(0.68, 0.34, 0.115, ORANGE, 'opacity="0.35"');
    out += s.circle(0.68, 0.36, 0.085, ORANGE);
    out += s.circle(0.70, 0.32, 0.06, RED);
    out += s.circle(0.66, 0.32, 0.052, GOLD);
    out += s.poly([[0.68, 0.18], [0.72, 0.33], [0.64, 0.33]], ORANGE);
    out += s.poly([[0.68, 0.24], [0.70, 0.33], [0.66, 0.33]], GOLD);
    // four smoke puffs rising left of the fire, clearly a column
    out += s.circle(0.63, 0.22, 0.045, GREY, 'opacity="0.9"');
    out += s.circle(0.59, 0.15, 0.038, GREY, 'opacity="0.75"');
    out += s.circle(0.55, 0.09, 0.03, GREY, 'opacity="0.6"');
    out += s.circle(0.52, 0.045, 0.022, GREY, 'opacity="0.45"');
    // ground
    out += s.rect(0, 0.86, 1, 0.14, DARK);
    out += s.line(0, 0.86, 1, 0.86, GOLD, 0.012);
    return out;
  },

  /* Lead 2 — India parliament. Cream paper, flat hemicycle arcs + colonnade
   * base + small central dome. Arcs are low and flat; seat dots small. */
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
    // three flat hemicycle arcs (seat rows)
    const rows = [
      { rx: 0.42, ry: 0.30, col: RED, dots: 9 },
      { rx: 0.34, ry: 0.23, col: BLUE, dots: 8 },
      { rx: 0.26, ry: 0.16, col: GOLD, dots: 7 },
    ];
    for (const row of rows) {
      out += s.arc(0.5, 0.78, row.rx, row.ry, 180, 360, row.col, 0.022);
      for (let i = 0; i < row.dots; i++) {
        const a = 195 + (i * 150) / (row.dots - 1);
        const rad = (a * Math.PI) / 180;
        const cx = 0.5 + row.rx * Math.cos(rad);
        const cy = 0.78 + row.ry * Math.sin(rad);
        out += s.circle(cx, cy, 0.016, row.col);
      }
    }
    return out;
  },

  /* Lead 3 — Europa Clipper flyby. Dark space, big Jupiter with 3 bands +
   * red spot, spacecraft 1.6x larger on a gentle arc trajectory. */
  satellite_planet(s, w, h) {
    let out = s.rect(0, 0, 1, 1, "#0B1230");
    // stars
    const stars = [[0.08, 0.18], [0.16, 0.45], [0.24, 0.12], [0.36, 0.30], [0.52, 0.14], [0.62, 0.38], [0.88, 0.16], [0.94, 0.45], [0.45, 0.55]];
    for (const [x, y] of stars) out += s.circle(x, y, 0.012, "#FFFFFF", 'opacity="0.85"');
    // Jupiter, right side, big
    out += s.circle(0.80, 0.62, 0.30, "#D9A05B");
    out += s.ellipse(0.80, 0.55, 0.26, 0.05, "#B97E3E");
    out += s.ellipse(0.80, 0.66, 0.28, 0.05, "#E8C08A");
    out += s.ellipse(0.80, 0.74, 0.24, 0.045, "#B97E3E");
    out += s.ellipse(0.88, 0.70, 0.055, 0.035, RED);
    // gentle arc trajectory (no sine wave)
    out += s.path(
      `M ${(0.06 * w).toFixed(1)} ${(0.88 * h).toFixed(1)} ` +
      `Q ${(0.30 * w).toFixed(1)} ${(0.30 * h).toFixed(1)} ${(0.58 * w).toFixed(1)} ${(0.52 * h).toFixed(1)}`,
      "none", `stroke="${GOLD}" stroke-width="${(0.02 * h).toFixed(1)}" stroke-dasharray="${(0.05 * h).toFixed(1)} ${(0.03 * h).toFixed(1)}"`);
    // spacecraft, 1.6x larger: body + two panels + dish
    const bx = 0.34, by = 0.52;
    out += s.poly([[bx - 0.02, by - 0.06], [bx + 0.05, by], [bx - 0.02, by + 0.06], [bx - 0.06, by + 0.03], [bx - 0.06, by - 0.03]], "#C8CCD4");
    out += s.rect(bx - 0.14, by - 0.025, 0.09, 0.05, BLUE);
    out += s.rect(bx + 0.05, by - 0.025, 0.09, 0.05, BLUE);
    out += s.circle(bx + 0.015, by - 0.05, 0.025, GOLD);
    // Earth sliver bottom-left
    out += s.ellipse(0.10, 0.98, 0.16, 0.10, BLUE);
    out += s.ellipse(0.10, 0.94, 0.16, 0.06, TEAL);
    return out;
  },

  /* Secondary 4 — US jobless claims. Cream paper, descending bars, red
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

  /* Secondary 5 — Epstein files bill. REBUILT: Capitol dome (left) +
   * sealed document with vote check (right). */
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
    // red wax seal
    out += s.circle(0.64, 0.80, 0.055, RED);
    out += s.circle(0.64, 0.80, 0.035, "#C03A45");
    // green vote check over the document
    out += s.path(
      `M ${(0.74 * w).toFixed(1)} ${(0.82 * h).toFixed(1)} ` +
      `L ${(0.79 * w).toFixed(1)} ${(0.88 * h).toFixed(1)} ` +
      `L ${(0.88 * w).toFixed(1)} ${(0.72 * h).toFixed(1)}`,
      "none", `stroke="${GREEN}" stroke-width="${(0.045 * h).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"`);
    return out;
  },

  /* Secondary 6 — Seoul court. REBUILT: courthouse facade (left) + gavel
   * (right) + small gift box with red ribbon (luxury-gift motif). */
  court_gavel(s, w, h) {
    let out = s.rect(0, 0, 1, 1, CREAM);
    // courthouse facade
    out += s.poly([[0.04, 0.42], [0.24, 0.22], [0.44, 0.42]], INK); // pediment
    out += s.circle(0.24, 0.33, 0.03, GOLD);
    out += s.rect(0.06, 0.42, 0.36, 0.42, "#2E3A5C");
    for (let i = 0; i < 4; i++) {
      const x = 0.09 + i * 0.09;
      out += s.rect(x, 0.46, 0.03, 0.38, PAPER);
    }
    out += s.rect(0.04, 0.84, 0.40, 0.06, GOLD);
    // gavel: head + handle, diagonal, right side
    out += s.path(
      `M ${(0.60 * w).toFixed(1)} ${(0.30 * h).toFixed(1)} ` +
      `L ${(0.78 * w).toFixed(1)} ${(0.48 * h).toFixed(1)} ` +
      `L ${(0.72 * w).toFixed(1)} ${(0.54 * h).toFixed(1)} ` +
      `L ${(0.54 * w).toFixed(1)} ${(0.36 * h).toFixed(1)} Z`,
      "#6B3F22");
    out += s.line(0.66, 0.44, 0.88, 0.66, "#8A5A30", 0.05);
    out += s.circle(0.69, 0.47, 0.02, GOLD);
    // gift box with red ribbon, bottom-centre-right
    out += s.rect(0.52, 0.68, 0.20, 0.16, "#2E5A88");
    out += s.rect(0.50, 0.64, 0.24, 0.05, "#24476B");
    out += s.rect(0.605, 0.64, 0.03, 0.20, RED);
    out += s.circle(0.62, 0.62, 0.025, RED);
    out += s.circle(0.585, 0.615, 0.02, RED);
    out += s.circle(0.655, 0.615, 0.02, RED);
    return out;
  },

  /* Secondary 7 — EU visa curbs. Burgundy passport with gold emblem +
   * big red circular stamp. */
  passport_stamp(s, w, h) {
    let out = s.rect(0, 0, 1, 1, NAVY);
    // passport, slightly rotated
    out += s.path(
      `M ${(0.10 * w).toFixed(1)} ${(0.28 * h).toFixed(1)} ` +
      `L ${(0.44 * w).toFixed(1)} ${(0.20 * h).toFixed(1)} ` +
      `L ${(0.50 * w).toFixed(1)} ${(0.80 * h).toFixed(1)} ` +
      `L ${(0.16 * w).toFixed(1)} ${(0.88 * h).toFixed(1)} Z`,
      "#6B1426");
    out += s.circle(0.30, 0.52, 0.11, GOLD, 'opacity="0.9"');
    out += s.circle(0.30, 0.52, 0.07, "#6B1426");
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
   * front row of 3 bigger tents, water line, rain streaks. */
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
   * small houses at the base, red marker on the scar. */
  mountain_landslide(s, w, h) {
    let out = s.rect(0, 0, 1, 1, "#C7D3E0");
    // mountains
    out += s.poly([[0.02, 0.86], [0.30, 0.24], [0.58, 0.86]], "#5A6B7F");
    out += s.poly([[0.30, 0.24], [0.36, 0.34], [0.28, 0.34]], "#FFFFFF");
    out += s.poly([[0.48, 0.86], [0.72, 0.38], [0.96, 0.86]], "#7A8A9E");
    out += s.poly([[0.72, 0.38], [0.76, 0.46], [0.68, 0.46]], "#FFFFFF");
    // landslide scar: brown diagonal band down the big mountain
    out += s.poly([[0.26, 0.32], [0.34, 0.32], [0.22, 0.86], [0.14, 0.86]], "#8A5A30");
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

  /* Secondary 11 — SoCal flood. REBUILT: two big houses half-submerged,
   * clear water line, rain, car roof poking out. Readable at 60px. */
  flood_water(s, w, h) {
    let out = s.rect(0, 0, 1, 1, "#7A8A9E");
    // rain streaks (kept out of the top-right badge zone)
    const rain = [[0.08, 0.10], [0.20, 0.22], [0.32, 0.08], [0.44, 0.20], [0.06, 0.32], [0.26, 0.34]];
    for (const [x, y] of rain) out += s.line(x, y, x - 0.02, y + 0.10, "#D8E2EC", 0.012, 'opacity="0.8"');
    // house 1 (left, red roof)
    out += s.poly([[0.04, 0.44], [0.20, 0.22], [0.36, 0.44]], RED);
    out += s.rect(0.06, 0.44, 0.28, 0.30, CREAM);
    out += s.rect(0.10, 0.52, 0.06, 0.08, NAVY);
    out += s.rect(0.22, 0.52, 0.06, 0.08, NAVY);
    out += s.rect(0.28, 0.24, 0.04, 0.10, "#6B3F22"); // chimney
    // house 2 (right, slate roof)
    out += s.poly([[0.52, 0.48], [0.68, 0.28], [0.84, 0.48]], SLATE);
    out += s.rect(0.54, 0.48, 0.28, 0.26, SAND);
    out += s.rect(0.58, 0.56, 0.06, 0.08, NAVY);
    out += s.rect(0.70, 0.56, 0.06, 0.08, NAVY);
    // flood water covering the lower halves
    out += s.rect(0, 0.62, 1, 0.38, BLUE, 'opacity="0.92"');
    out += s.line(0, 0.62, 1, 0.62, "#7FB0D8", 0.018);
    out += s.line(0.12, 0.72, 0.30, 0.72, "#7FB0D8", 0.012, 'opacity="0.7"');
    out += s.line(0.55, 0.78, 0.78, 0.78, "#7FB0D8", 0.012, 'opacity="0.7"');
    // car roof poking out of the water
    out += s.rect(0.86, 0.58, 0.12, 0.06, "#3A2E22");
    out += s.rect(0.88, 0.52, 0.08, 0.06, "#5A6B7F");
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
