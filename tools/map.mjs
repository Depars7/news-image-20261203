/**
 * Dot-matrix world map for the News Image 3 Dec 2026 v3.
 * Land dots sampled from land.json (Natural Earth 110m polygons) on a 5px
 * grid; numbered pins with iterative collision relaxation + leader lines.
 * Projection: equirectangular, lon -168..192, lat -58..78 (v3 crop: the
 * far north is cut so the inhabited latitudes get more pixels).
 */
import { readFileSync } from "node:fs";

const LON0 = -168, LON1 = 192, LAT0 = -58, LAT1 = 78;

export function project(lon, lat, w, h) {
  return [
    ((lon - LON0) / (LON1 - LON0)) * w,
    ((LAT1 - lat) / (LAT1 - LAT0)) * h,
  ];
}

/** Ray-casting point-in-polygon in lon/lat space. */
function inside(lon, lat, ring) {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if (((yi > lat) !== (yj > lat)) &&
        (lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi)) c = !c;
  }
  return c;
}

export function loadLand(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

/** Dots inside any land polygon on a 5px grid. Returns [[x,y],...] in px. */
export function landDots(land, w, h, step = 5) {
  const dots = [];
  for (let y = step / 2; y < h; y += step) {
    const lat = LAT1 - (y / h) * (LAT1 - LAT0);
    for (let x = step / 2; x < w; x += step) {
      const lon = LON0 + (x / w) * (LON1 - LON0);
      let hit = false;
      for (const poly of land) {
        if (inside(lon, lat, poly)) { hit = true; break; }
      }
      if (hit) dots.push([x, y]);
    }
  }
  return dots;
}

/**
 * Relax pin positions so no two pins are closer than minDist px.
 * Deterministic: fixed iteration count, no randomness.
 * Returns [{id, tx, ty, x, y}] — (tx,ty) true position, (x,y) drawn position.
 */
export function relaxPins(pins, w, h, minDist = 14, iters = 80) {
  const pts = pins.map((p) => {
    const [x, y] = project(p.lon, p.lat, w, h);
    return { id: p.story_id, tx: x, ty: y, x, y };
  });
  for (let k = 0; k < iters; k++) {
    let moved = false;
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i], b = pts[j];
        const dx = b.x - a.x, dy = b.y - a.y;
        const d = Math.hypot(dx, dy);
        if (d < minDist && d > 0.001) {
          const push = (minDist - d) / 2;
          const ux = dx / d, uy = dy / d;
          a.x -= ux * push; a.y -= uy * push;
          b.x += ux * push; b.y += uy * push;
          moved = true;
        } else if (d <= 0.001) {
          // identical true positions (e.g. two DC stories): split horizontally
          a.x -= minDist / 2; b.x += minDist / 2;
          moved = true;
        }
      }
    }
    for (const p of pts) {
      p.x = Math.min(Math.max(p.x, 9), w - 9);
      p.y = Math.min(Math.max(p.y, 9), h - 9);
    }
    if (!moved) break;
  }
  return pts;
}

/** Full map SVG: dots + leader lines + numbered pins. */
export function renderMap(land, pins, w, h) {
  const dots = landDots(land, w, h);
  const placed = relaxPins(pins, w, h);
  let s = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">`;
  s += `<rect x="0" y="0" width="${w}" height="${h}" fill="#EDE8DA"/>`;
  for (const [x, y] of dots) {
    s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.9" fill="#4A5568"/>`;
  }
  for (const p of placed) {
    // true position: tiny dot; leader line if the pin was displaced
    s += `<circle cx="${p.tx.toFixed(1)}" cy="${p.ty.toFixed(1)}" r="1.6" fill="#A31621"/>`;
    if (Math.hypot(p.x - p.tx, p.y - p.ty) > 1) {
      s += `<line x1="${p.tx.toFixed(1)}" y1="${p.ty.toFixed(1)}" x2="${p.x.toFixed(1)}" y2="${p.y.toFixed(1)}" stroke="#A31621" stroke-width="1"/>`;
    }
    s += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="6.5" fill="#A31621" stroke="#FFFFFF" stroke-width="1.5"/>`;
    s += `<text x="${p.x.toFixed(1)}" y="${(p.y + 3.2).toFixed(1)}" font-family="Inter, sans-serif" font-size="9" font-weight="800" fill="#FFFFFF" text-anchor="middle">${p.id}</text>`;
  }
  s += `</svg>`;
  return s;
}
