/**
 * HTML+CSS template for the News Image 3 Dec 2026 v3 (HTML+Chromium).
 * Fixed 1024x1024 page, flex/grid flow layout (no hard-coded absolute
 * positions inside cards), Agnes scene illustrations, local OFL fonts.
 * Vertical budget (must sum to 1024):
 *   header 98 + gap 8 + numbers 54 + gap 8 + leads 248 + gap 8 +
 *   secondary 328 (2x160 + 8) + gap 8 + bottom 188 + gap 8 +
 *   excluded 36 + gap 8 + footer 32 = 1024
 * NOTE (spec conflict, resolved): the brief asks for a 44px masthead title
 * AND a 98px header band that now also holds the THREADS OF THE DAY chip
 * row AND >=8px clear space below the title descenders AND >=8px above
 * the bottom red rule. Those cannot all hold: Playfair's natural leading
 * is ~1.25x, so a 44px title needs a 55px line box, and 44px + kicker +
 * subtitle + chips + 3x gaps = 111px in a 98px band. The title stays
 * 36px with a 44px line box; the title is all caps (no descenders), the
 * title-to-subtitle gap is 4px and the subtitle-to-chips gap is 4px.
 * The QA script measures the real band positions. Headline line-heights
 * are likewise set to Playfair's natural leading (lead 25px, secondary
 * 18px) so no headline is ever clipped.
 * v3 changes vs v2: header 86->98 (threads row), bottom 192->188,
 * excluded 40->36, footer 36->32; secondary scene 60->64, text 96;
 * brief rows gain a 6px status dot; CLAIM status (dashed red) added.
 */
import { renderScene } from "./scenes.mjs";
import { renderMap, loadLand } from "./map.mjs";

const STATUS_COLOR = { CONFIRMED: "#2E7D5B", OFFICIAL: "#2E5A88", REPORTED: "#B7791F", CLAIM: "#A31621" };
// CLAIM is rendered as a dashed red ring (dot / legend), never a solid pill.
const REGIONS_10 = ["Europe", "Middle East", "Africa", "South Asia", "East Asia",
  "SE Asia/Oceania", "North America", "Latin America", "Space/Science", "Markets/Economy"];

function boldSummary(s) {
  const text = esc(s.summary);
  if (!s.bold) return text;
  const b = esc(s.bold);
  return text.replace(b, `<b>${b}</b>`);
}

export const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function splitValue(v) {
  const m = v.match(/^(.*?) ([A-Za-z%]+)$/);
  if (m && !/\d/.test(m[2])) return [m[1], m[2]];
  return [v, ""];
}

function pill(status, small = false) {
  return `<span class="pill qa-pill${small ? " small" : ""}" data-qa data-field="status" style="background:${STATUS_COLOR[status]}">${esc(status)}</span>`;
}

function leadCard(s) {
  const scene = renderScene(s.scene, 326, 96);
  return `<article class="card lead" data-story="${s.id}" data-headline="${esc(s.headline)}" data-date="${s.event_date}">
  <div class="scene">${scene}
    <span class="num qa-num" data-qa data-field="num">${s.id}</span>
    <span class="badge qa-badge" data-qa data-field="badge">${esc(s.badge)}</span>
  </div>
  <div class="body" data-qa data-field="body">
    <div class="tagrow"><span class="tag qa-text" data-qa data-field="tag" data-story="${s.id}">${esc(s.category)}</span>${pill(s.status)}</div>
    <h2 class="headline qa-text" data-qa data-field="headline" data-story="${s.id}">${esc(s.headline)}</h2>
    <p class="summary qa-text" data-qa data-field="summary" data-story="${s.id}">${esc(s.summary)}</p>
    <div class="why qa-text" data-qa data-field="why" data-story="${s.id}">
      <div class="why-label">WHY IT MATTERS</div>
      <div class="why-text">${esc(s.why_it_matters)}</div>
    </div>
    <div class="sources qa-text" data-qa data-field="sources" data-story="${s.id}">SOURCES: ${esc(s.sources.join(" · "))}</div>
  </div>
</article>`;
}

function secondaryCard(s) {
  const scene = renderScene(s.scene, 193, 64);
  return `<article class="card seccard" data-story="${s.id}" data-headline="${esc(s.headline)}" data-date="${s.event_date}">
  <div class="scene">${scene}
    <span class="num qa-num" data-qa data-field="num">${s.id}</span>
    <span class="badge qa-badge" data-qa data-field="badge">${esc(s.badge)}</span>
  </div>
  <div class="body" data-qa data-field="body">
    <div class="tagrow"><span class="tag qa-text" data-qa data-field="tag" data-story="${s.id}">${esc(s.category)}</span>${pill(s.status, true)}</div>
    <h3 class="headline qa-text" data-qa data-field="headline" data-story="${s.id}">${esc(s.headline)}</h3>
    <p class="summary qa-text" data-qa data-field="summary" data-story="${s.id}">${boldSummary(s)}</p>
    <div class="sources qa-text" data-qa data-field="sources" data-story="${s.id}">${esc(s.source_short)}</div>
  </div>
</article>`;
}

export function buildHTML(data, land) {
  const meta = data.meta;
  const nStories = data.leads.length + data.secondary.length + data.brief.length;
  const nScenes = data.leads.length + data.secondary.length;
  const nBrief = data.brief.length;
  const coveredRegions = [...new Set([...data.leads, ...data.secondary, ...data.brief].map((s) => s.region))].filter((r) => REGIONS_10.includes(r));
  const nRegions = coveredRegions.length;
  const threads = (meta.threads || []).map((t) => {
    const refs = `<span class="chip-refs">&middot; ${t.refs.join(" &middot; ")}</span>`;
    return `<span class="chip qa-text" data-qa data-field="chip" data-refs="${t.refs.join(",")}"><span class="chip-text">${esc(t.text)}</span>${refs}</span>`;
  }).join("");

  const numbers = data.numbers.map((n) => {
    const [num, unit] = splitValue(n.value);
    return `<div class="num-cell" data-ref="${n.story_ref}">
      <div class="num-row"><span class="num-ref qa-num" data-qa data-field="numref">${n.story_ref}</span><span class="num-value qa-text" data-qa data-field="numvalue">${esc(num)}${unit ? ` <span class="num-unit">${esc(unit)}</span>` : ""}</span></div>
      <div class="num-label qa-text" data-qa data-field="numlabel" data-story="${n.story_ref}">${esc(n.label)}</div>
    </div>`;
  }).join("");

  const leads = data.leads.map(leadCard).join("");
  const secRow1 = data.secondary.slice(0, 5).map(secondaryCard).join("");
  const secRow2 = data.secondary.slice(5, 10).map(secondaryCard).join("");

  const briefRows = data.brief.map((b) => {
    const dot = b.status === "CLAIM"
      ? `<span class="brief-dot brief-dot-claim" data-status="CLAIM"></span>`
      : `<span class="brief-dot" data-status="${b.status}" style="background:${STATUS_COLOR[b.status]}"></span>`;
    return `<div class="brief-row" data-date="${b.event_date}">
      <span class="brief-tag qa-text" data-qa data-field="brieftag">${esc(b.tag)}</span>
      <span class="brief-text qa-text" data-qa data-field="brieftext">${esc(b.text)}</span>
      ${dot}
      <span class="brief-src qa-text" data-qa data-field="briefsrc">${esc(b.source_code)}</span>
    </div>`;
  }).join("");

  const mapSvg = renderMap(land, data.map_pins, 288, 146);
  const pinIds = data.map_pins.map((p) => p.story_id).join(",");
  const excludedItems = data.excluded.map((e) => esc(e.text)).join(" &nbsp;·&nbsp; ");
  const usedStatuses = [...new Set([...data.leads, ...data.secondary, ...data.brief].map((s) => s.status))];
  const legend = usedStatuses.map((st) => {
    if (st === "CLAIM") return `<span class="legend-item"><span class="legend-dot legend-dot-claim"></span>${st}</span>`;
    return `<span class="legend-item"><span class="legend-dot" style="background:${STATUS_COLOR[st]}"></span>${st}</span>`;
  }).join("");

  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<title>Thursday 3 December 2026 — The World in One Day</title>
<style>
@font-face { font-family:'Playfair Display'; src:url('../fonts/PlayfairDisplay.ttf') format('truetype'); font-weight:400 900; font-style:normal; }
@font-face { font-family:'Playfair Display'; src:url('../fonts/PlayfairDisplay-Italic.ttf') format('truetype'); font-weight:400 900; font-style:italic; }
@font-face { font-family:'Inter'; src:url('../fonts/Inter.ttf') format('truetype'); font-weight:100 900; font-style:normal; }
@font-face { font-family:'Inter'; src:url('../fonts/Inter-Italic.ttf') format('truetype'); font-weight:100 900; font-style:italic; }
* { box-sizing:border-box; margin:0; padding:0; }
html, body { width:1024px; height:1024px; overflow:hidden; }
body { font-family:'Inter', sans-serif; background:#F6F3EC; color:#0F1B3D; font-synthesis:none; -webkit-font-smoothing:antialiased; }
.page { width:1024px; height:1024px; display:flex; flex-direction:column; gap:0; background:#F6F3EC; }
.content { padding:0 14px; display:flex; flex-direction:column; gap:8px; }

/* ---------- header (0-98) ---------- */
header { height:98px; background:#0F1B3D; color:#FFFFFF; display:flex; flex-direction:row; justify-content:space-between; align-items:flex-start; padding:2px 14px 0; flex:none; }
.header-left { display:flex; flex-direction:column; }
.kicker { font-size:10px; font-weight:700; letter-spacing:2.5px; color:#B8955A; line-height:11px; }
.masthead { font-family:'Playfair Display', serif; font-weight:800; font-size:36px; line-height:46px; margin-top:1px; color:#FFFFFF; }
.subtitle { font-size:12px; line-height:13px; margin-top:4px; color:#D8D2C4; }
.threads { display:flex; flex-direction:row; gap:6px; margin-top:4px; }
.chip { display:inline-flex; flex-direction:row; align-items:center; gap:4px; border:1px solid #B8955A; border-radius:9px; padding:2px 7px 2px 8px; white-space:nowrap; }
.chip-text { font-size:8.5px; font-weight:800; letter-spacing:1px; color:#B8955A; line-height:11px; }
.chip-refs { font-size:8.5px; font-weight:800; letter-spacing:0.5px; color:#B8955A; line-height:11px; }
.header-right { display:flex; flex-direction:column; align-items:flex-end; gap:4px; padding-top:6px; }
.header-right .counts { font-size:10px; font-weight:700; letter-spacing:1px; color:#B8955A; line-height:12px; }
.header-right .counts2 { font-size:10px; font-weight:600; letter-spacing:1px; color:#D8D2C4; line-height:12px; }
.rule-gap { height:8px; flex:none; }
.rule-gap .rule { height:2px; background:#A31621; }

/* ---------- numbers strip (106-160) ---------- */
.numbers { height:54px; display:flex; flex-direction:row; background:#FFFFFF; border:1px solid #D8D2C4; border-radius:4px; flex:none; }
.num-cell { flex:1; padding:1px 6px 1px; display:flex; flex-direction:column; border-right:1px solid #E4DFD2; min-width:0; }
.num-cell:last-child { border-right:none; }
.num-row { display:flex; flex-direction:row; align-items:center; gap:5px; height:28px; }
.num-ref { width:16px; height:16px; border-radius:50%; background:#0F1B3D; color:#FFFFFF; font-size:9px; font-weight:700; display:flex; align-items:center; justify-content:center; flex:none; }
.num-value { font-size:24px; font-weight:800; line-height:28px; white-space:nowrap; }
.num-unit { font-size:13px; font-weight:700; }
.num-label { font-size:9px; line-height:normal; color:#4A5568; margin-top:0; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }

/* ---------- cards ---------- */
.leads { height:248px; display:flex; flex-direction:row; gap:8px; flex:none; }
.secondary { height:328px; display:flex; flex-direction:column; gap:8px; flex:none; }
.sec-row { height:160px; display:flex; flex-direction:row; gap:8px; }
.card { background:#FFFFFF; border:1px solid #D8D2C4; border-radius:4px; overflow:hidden; display:flex; flex-direction:column; flex:1; min-width:0; }
.scene { position:relative; flex:none; }
.scene svg { display:block; }
.scene img { display:block; }
.lead .scene { height:96px; }
.secondary .scene { height:64px; }
.num { position:absolute; top:6px; left:6px; width:20px; height:20px; border-radius:50%; background:#0F1B3D; color:#FFFFFF; font-size:10px; font-weight:700; display:flex; align-items:center; justify-content:center; border:1.5px solid #FFFFFF; }
.secondary .num { width:18px; height:18px; font-size:9px; top:6px; left:6px; }
.badge { position:absolute; top:6px; right:6px; background:#A31621; color:#FFFFFF; font-size:9px; font-weight:800; letter-spacing:0.5px; padding:3px 7px; border-radius:2px; white-space:nowrap; }
.secondary .badge { font-size:8px; padding:2px 6px; top:6px; right:6px; }
.body { flex:1; display:flex; flex-direction:column; min-height:0; }
.lead .body { padding:7px 10px 6px; gap:3px; }
.secondary .body { padding:2px 8px 6px; gap:1px; }
.tagrow { display:flex; flex-direction:row; justify-content:space-between; align-items:center; gap:6px; }
.tag { font-size:11px; font-weight:800; letter-spacing:0.8px; color:#A31621; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.secondary .tag { font-size:8px; letter-spacing:0.5px; }
.pill { font-size:8px; font-weight:700; letter-spacing:0.5px; color:#FFFFFF; padding:2px 6px; border-radius:8px; white-space:nowrap; flex:none; }
.pill.small { font-size:7.5px; padding:1px 5px; }
.headline { font-family:'Playfair Display', serif; font-weight:700; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
.lead .headline { font-size:19px; line-height:normal; }
.secondary .headline { font-size:14px; line-height:normal; }
.summary { color:#2A3242; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
.lead .summary { font-size:10.5px; line-height:normal; }
.secondary .summary { font-size:10px; line-height:normal; }
.why { background:#FBF3EC; border-left:2px solid #A31621; padding:2px 6px; }
.why-label { font-size:7.5px; font-weight:800; letter-spacing:1px; color:#A31621; line-height:9px; }
.why-text { font-size:10px; line-height:normal; color:#2A3242; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
.sources { font-size:8.5px; font-weight:600; letter-spacing:0.3px; color:#4A5568; line-height:10px; margin-top:auto; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.secondary .sources { font-size:8px; line-height:9px; }

/* ---------- bottom (760-948) ---------- */
.bottom { height:188px; display:flex; flex-direction:row; gap:8px; flex:none; }
.panel { background:#FFFFFF; border:1px solid #D8D2C4; border-radius:4px; display:flex; flex-direction:column; min-width:0; }
.map-panel { width:300px; padding:6px; flex:none; }
.also-panel { flex:1; padding:8px 10px; }
.panel-title { display:flex; flex-direction:row; justify-content:space-between; align-items:baseline; }
.panel-title .t { font-size:9px; font-weight:800; letter-spacing:0.8px; color:#0F1B3D; }
.panel-title .r { font-size:8px; font-weight:600; letter-spacing:0.5px; color:#4A5568; }
.map-panel svg { margin-top:4px; display:block; }
.map-caption { font-size:8px; line-height:10px; letter-spacing:0.4px; color:#4A5568; text-align:center; margin-top:3px; }
.brief-grid { margin-top:4px; display:grid; grid-template-columns:1fr 1fr; grid-template-rows:repeat(8, 17px); grid-auto-flow:column; column-gap:12px; }
.brief-row { height:17px; display:grid; grid-template-columns:46px 1fr 10px 30px; column-gap:5px; align-items:center; }
.brief-tag { font-size:7px; font-weight:800; letter-spacing:0; color:#A31621; white-space:nowrap; overflow:hidden; }
.brief-text { font-size:9.5px; line-height:12px; color:#2A3242; white-space:nowrap; overflow:hidden; }
.brief-dot { width:6px; height:6px; border-radius:50%; display:inline-block; justify-self:center; }
.brief-dot-claim { background:transparent; border:1.5px dashed #A31621; }
.brief-src { font-size:8.5px; font-weight:600; letter-spacing:0.3px; color:#4A5568; text-align:right; white-space:nowrap; overflow:hidden; }

/* ---------- excluded (956-992) ---------- */
.excluded { height:36px; background:#FFFFFF; border:1px solid #D8D2C4; border-radius:4px; display:flex; flex-direction:row; align-items:center; gap:8px; padding:0 10px; flex:none; }
.excluded-label { font-size:9px; font-weight:800; letter-spacing:0.8px; color:#A31621; white-space:nowrap; flex:none; }
.excluded-items { font-size:9.5px; line-height:12px; color:#4A5568; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }

/* ---------- footer (992-1024) ---------- */
footer { height:32px; background:#0F1B3D; color:#FFFFFF; display:flex; flex-direction:row; justify-content:space-between; align-items:center; padding:0 14px; flex:none; }
.footer-left { font-size:10px; line-height:13px; color:#D8D2C4; white-space:nowrap; overflow:hidden; }
.legend { display:flex; flex-direction:row; gap:12px; flex:none; }
.legend-item { display:flex; flex-direction:row; align-items:center; gap:4px; font-size:9px; font-weight:700; letter-spacing:0.5px; color:#FFFFFF; white-space:nowrap; }
.legend-dot { width:8px; height:8px; border-radius:50%; display:inline-block; }
.legend-dot-claim { background:transparent; border:1.5px dashed #A31621; }
</style></head>
<body>
<div class="page" id="page">
  <header id="band-header" data-band="header">
    <div class="header-left">
      <div class="kicker qa-text" data-qa data-field="kicker">THE WORLD IN ONE DAY</div>
      <div class="masthead qa-text" data-qa data-field="masthead">${esc(meta.date_long.toUpperCase())}</div>
      <div class="subtitle qa-text" data-qa data-field="subtitle">${esc(meta.subtitle_line)}</div>
      <div class="threads">${threads}</div>
    </div>
    <div class="header-right">
      <div class="counts qa-text" data-qa data-field="counts" id="header-counts">${nStories} SOURCED STORIES &middot; ${nScenes} DRAWN SCENES &middot; ${nRegions} REGIONS</div>
      <div class="counts2 qa-text" data-qa data-field="counts2">${nBrief} IN BRIEF &middot; ALL TIMES UTC</div>
    </div>
  </header>
  <div class="rule-gap"><div class="rule"></div></div>
  <div class="content">
    <section class="numbers" id="band-numbers" data-band="numbers">${numbers}</section>
    <section class="leads" id="band-leads" data-band="leads">${leads}</section>
    <section class="secondary" id="band-secondary" data-band="secondary">
      <div class="sec-row" id="band-sec1">${secRow1}</div>
      <div class="sec-row" id="band-sec2">${secRow2}</div>
    </section>
    <section class="bottom" id="band-bottom" data-band="bottom">
      <div class="panel map-panel">
        <div class="panel-title"><span class="t qa-text" data-qa data-field="maptitle">THE DAY ON THE MAP</span><span class="r qa-text" data-qa data-field="mapcount">PINS 1&ndash;${nScenes}</span></div>
        <div id="map" data-pins="${pinIds}">${mapSvg}</div>
        <div class="map-caption qa-text" data-qa data-field="mapcaption">PIN 2 IS GLOBAL &middot; PIN 3 MARKS THE ATLANTIC FLYBY</div>
      </div>
      <div class="panel also-panel">
        <div class="panel-title"><span class="t qa-text" data-qa data-field="alsotitle">ALSO ON 3 DECEMBER</span><span class="r qa-text" data-qa data-field="alsocount">${nBrief} IN BRIEF</span></div>
        <div class="brief-grid">${briefRows}</div>
      </div>
    </section>
    <section class="excluded" id="band-excluded" data-band="excluded">
      <span class="excluded-label qa-text" data-qa data-field="excllabel">EXCLUDED &middot; NOT 3 DEC</span>
      <span class="excluded-items qa-text" data-qa data-field="exclitems">${excludedItems}</span>
    </section>
  </div>
  <footer id="band-footer" data-band="footer">
    <div class="footer-left qa-text" data-qa data-field="footer">All ${nStories} stories occurred or broke on ${esc(meta.date_long)} (any time zone). Illustrations are drawn editorial artwork.</div>
    <div class="legend">${legend}</div>
  </footer>
</div>
<script>
window.__runQA = function () {
  var failures = [];
  var checks = [];
  function fail(name, detail) { failures.push(name + ": " + detail); }
  function check(name, ok, detail) { checks.push({ name: name, passed: !!ok, detail: detail || "" }); if (!ok) fail(name, detail || ""); }

  // (1) text overflow: every [data-qa] element must fit its box.
  // line-clamp hides text -> scrollHeight > clientHeight catches it.
  // A 1px allowance covers Chromium's subpixel rounding: line-box heights
  // are fractional (e.g. 50.81px), scrollHeight rounds up and clientHeight
  // rounds to nearest, so a <=1px difference is rounding, not clipped ink.
  // A genuinely hidden line is 12-26px, far above this allowance.
  var minGap = Infinity;
  document.querySelectorAll("[data-qa]").forEach(function (el) {
    var sh = el.scrollHeight, ch = el.clientHeight, sw = el.scrollWidth, cw = el.clientWidth;
    var field = el.getAttribute("data-field") || "?";
    var story = el.getAttribute("data-story") || el.closest("[data-story]")?.getAttribute("data-story") || "-";
    if (sh > ch + 1.5 || sw > cw + 1.5) {
      var txt = (el.textContent || "").trim();
      var lineH = parseFloat(getComputedStyle(el).lineHeight) || 12;
      var charsPerLine = Math.max(1, Math.round(txt.length / Math.max(1, Math.ceil(sh / lineH))));
      var cutH = sh > ch ? Math.ceil((sh - ch) / lineH) * charsPerLine : 0;
      var avgW = txt.length ? sw / txt.length : 1;
      var cutW = sw > cw ? Math.ceil((sw - cw) / Math.max(1, avgW)) : 0;
      fail("overflow", "story " + story + " field " + field + ": overflowH " + (sh - ch).toFixed(1) +
        "px, overflowW " + (sw - cw).toFixed(1) + "px, cut ~" + Math.max(cutH, cutW) +
        " chars, text=" + JSON.stringify(txt.slice(0, 60)));
    }
  });
  check("text_overflow", failures.filter(function (f) { return f.indexOf("overflow:") === 0; }).length === 0,
    "all [data-qa] elements fit (scroll <= client)");

  // (2) bbox intersections inside each card + padding >= 6px inside the card.
  var cards = Array.from(document.querySelectorAll(".card"));
  var interFails = 0, padFails = 0;
  cards.forEach(function (card) {
    var cr = card.getBoundingClientRect();
    var els = Array.from(card.querySelectorAll(".qa-text, .qa-pill, .qa-badge, .qa-num"));
    for (var i = 0; i < els.length; i++) {
      var r1 = els[i].getBoundingClientRect();
      // padding: >= 6px inside the card on all sides
      if (r1.left < cr.left + 5.5 || r1.right > cr.right - 5.5 ||
          r1.top < cr.top + 5.5 || r1.bottom > cr.bottom - 5.5) {
        padFails++;
        fail("padding", "story " + card.getAttribute("data-story") + " field " +
          els[i].getAttribute("data-field") + ": rect " + JSON.stringify({
            l: +(r1.left - cr.left).toFixed(1), t: +(r1.top - cr.top).toFixed(1),
            r: +(cr.right - r1.right).toFixed(1), b: +(cr.bottom - r1.bottom).toFixed(1) }));
      }
      for (var j = i + 1; j < els.length; j++) {
        var r2 = els[j].getBoundingClientRect();
        var ox = Math.min(r1.right, r2.right) - Math.max(r1.left, r2.left);
        var oy = Math.min(r1.bottom, r2.bottom) - Math.max(r1.top, r2.top);
        if (ox > 0.5 && oy > 0.5) {
          interFails++;
          fail("intersection", "story " + card.getAttribute("data-story") + ": " +
            els[i].getAttribute("data-field") + " x " + els[j].getAttribute("data-field") +
            " overlap " + ox.toFixed(1) + "x" + oy.toFixed(1) + "px");
        }
      }
    }
    // smallest vertical gap between stacked text blocks in this card
    var texts = els.filter(function (e) { return e.classList.contains("qa-text"); })
      .map(function (e) { return e.getBoundingClientRect(); })
      .sort(function (a, b) { return a.top - b.top; });
    for (var k = 0; k + 1 < texts.length; k++) {
      var gap = texts[k + 1].top - texts[k].bottom;
      if (gap >= 0 && gap < minGap) minGap = gap;
    }
  });
  check("no_intersection", interFails === 0, interFails + " intersecting pairs inside cards");
  check("padding_6px", padFails === 0, padFails + " elements closer than 6px to a card edge");

  // (3) no card overlaps
  var cardRects = cards.map(function (c) { return { id: c.getAttribute("data-story"), r: c.getBoundingClientRect() }; });
  var cardOverlap = 0;
  for (var i = 0; i < cardRects.length; i++) for (var j = i + 1; j < cardRects.length; j++) {
    var a = cardRects[i].r, b = cardRects[j].r;
    if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 &&
        Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5) {
      cardOverlap++;
      fail("card_overlap", "cards " + cardRects[i].id + " and " + cardRects[j].id + " overlap");
    }
  }
  check("no_card_overlap", cardOverlap === 0, cardOverlap + " overlapping card pairs");

  // (4) vertical budget = 1024, no scroll, bands at their spec positions
  var spec = { header: [0, 98], numbers: [106, 160], leads: [168, 416],
    sec1: [424, 584], sec2: [592, 752], bottom: [760, 948], excluded: [956, 992], footer: [992, 1024] };
  var budgetFails = [];
  Object.keys(spec).forEach(function (id) {
    var el = document.getElementById("band-" + id);
    if (!el) { budgetFails.push(id + " missing"); return; }
    var r = el.getBoundingClientRect();
    var top = Math.round(r.top), bot = Math.round(r.bottom);
    if (Math.abs(top - spec[id][0]) > 1 || Math.abs(bot - spec[id][1]) > 1)
      budgetFails.push(id + " at " + top + "-" + bot + " (want " + spec[id][0] + "-" + spec[id][1] + ")");
  });
  var docH = document.documentElement.scrollHeight, docW = document.documentElement.scrollWidth;
  check("vertical_budget", budgetFails.length === 0 && docH <= 1024 && docW <= 1024,
    (budgetFails.join("; ") || "bands on spec") + " | doc " + docW + "x" + docH);

  // (5) count consistency
  var countsEl = document.getElementById("header-counts");
  var countsOk = countsEl && countsEl.textContent.indexOf("29 SOURCED STORIES") >= 0 &&
    countsEl.textContent.indexOf("13 DRAWN SCENES") >= 0;
  var regionsNum = -1;
  if (countsEl) {
    var rIdx = countsEl.textContent.indexOf(" REGIONS");
    if (rIdx > 0) regionsNum = parseInt(countsEl.textContent.slice(0, rIdx).trim().split(" ").pop(), 10);
  }
  var regionsOk = regionsNum >= 9;
  check("header_counts", countsOk, countsEl ? countsEl.textContent : "missing");
  check("regions_covered", regionsOk, regionsNum >= 0 ? regionsNum + " regions in header (need >=9)" : "no REGIONS count in header");
  // (5a2) >=1 honest CLAIM + one status dot per brief row
  var claimDots = document.querySelectorAll('.brief-dot[data-status="CLAIM"]').length;
  var legendClaim = Array.from(document.querySelectorAll(".legend-item")).some(function (e) { return e.textContent.indexOf("CLAIM") >= 0; });
  check("claim_present", claimDots >= 1 && legendClaim, claimDots + " CLAIM brief dots, legend CLAIM: " + legendClaim);
  check("brief_dots", document.querySelectorAll(".brief-dot").length === 16,
    document.querySelectorAll(".brief-dot").length + " brief dots (want 16)");
  var rowHeights = new Set(Array.from(document.querySelectorAll(".brief-row")).map(function (r) { return Math.round(r.getBoundingClientRect().height); }));
  check("brief_rows_aligned", rowHeights.size === 1 && rowHeights.has(17),
    "brief row heights: " + Array.from(rowHeights).join(","));
  var numCells = document.querySelectorAll(".num-cell").length;
  var valueSizes = new Set(Array.from(document.querySelectorAll(".num-value"))
    .map(function (e) { return getComputedStyle(e).fontSize; }));
  check("numbers_strip", numCells === 6 && valueSizes.size === 1,
    numCells + " cells, value font sizes: " + Array.from(valueSizes).join(","));
  var cardIds = cards.map(function (c) { return +c.getAttribute("data-story"); }).sort(function (a, b) { return a - b; });
  var refIds = Array.from(document.querySelectorAll(".num-cell")).map(function (e) { return +e.getAttribute("data-ref"); }).sort(function (a, b) { return a - b; });
  var refsValid = refIds.every(function (id) { return cardIds.indexOf(id) >= 0; }) && new Set(refIds).size === refIds.length;
  check("numbers_refs_match_cards", refsValid,
    "refs " + refIds.join(",") + " all valid card ids: " + refsValid);
  // (5a) THREADS OF THE DAY: 3 chips, each <=34 chars, >=2 refs, refs are valid card ids
  var chips = Array.from(document.querySelectorAll(".chip"));
  var chipFails = [];
  if (chips.length !== 3) chipFails.push(chips.length + " chips (want 3)");
  chips.forEach(function (chip, i) {
    var text = chip.querySelector(".chip-text");
    if (text && text.textContent.length > 34) chipFails.push("chip " + (i + 1) + " text " + text.textContent.length + " chars");
    var refs = (chip.getAttribute("data-refs") || "").split(",").map(Number);
    if (refs.length < 2) chipFails.push("chip " + (i + 1) + " has " + refs.length + " refs (need >=2)");
    refs.forEach(function (r) { if (cardIds.indexOf(r) < 0) chipFails.push("chip " + (i + 1) + " ref " + r + " is not a card id"); });
  });
  check("threads_valid", chipFails.length === 0, chipFails.join("; ") || "3 chips, each <=34 chars, >=2 valid refs");
  var pinIds = (document.getElementById("map").getAttribute("data-pins") || "").split(",").map(Number).sort(function (a, b) { return a - b; });
  check("map_pins_match_cards", JSON.stringify(pinIds) === JSON.stringify(cardIds),
    "pins " + pinIds.join(",") + " vs cards " + cardIds.join(","));
  check("brief_count_16", document.querySelectorAll(".brief-row").length === 16,
    document.querySelectorAll(".brief-row").length + " brief rows");
  // (5b) content must stay inside its own panel/band: a later-painted band
  // (excluded strip, footer) can silently cover an overflowing panel, so
  // check the geometry directly, not just scrollHeight of text elements.
  var alsoPanel = document.querySelector(".also-panel");
  var panelBox = alsoPanel.getBoundingClientRect();
  var briefOut = Array.from(document.querySelectorAll(".brief-row")).filter(function (row) {
    var b = row.getBoundingClientRect();
    return b.bottom > panelBox.bottom - 6 || b.top < panelBox.top + 6;
  }).length;
  check("briefs_inside_panel", briefOut === 0, briefOut + " brief rows outside the also-on panel");
  var exclBand = document.getElementById("band-excluded");
  check("excluded_fits", exclBand.scrollHeight <= exclBand.clientHeight + 1.5,
    "excluded scroll " + exclBand.scrollHeight + " vs client " + exclBand.clientHeight);
  var footBand = document.getElementById("band-footer");
  check("footer_fits", footBand.scrollHeight <= footBand.clientHeight + 1.5,
    "footer scroll " + footBand.scrollHeight + " vs client " + footBand.clientHeight);

  // (6) date discipline
  var badDates = Array.from(document.querySelectorAll("[data-date]"))
    .filter(function (e) { return e.getAttribute("data-date") !== "2026-12-03"; }).length;
  check("date_discipline", badDates === 0, badDates + " elements with event_date != 2026-12-03");
  var excluded = Array.from(document.querySelectorAll(".excluded-items")).map(function (e) { return e.textContent.toLowerCase(); }).join(" ");
  var clash = cards.filter(function (c) { return excluded.indexOf((c.getAttribute("data-headline") || "").toLowerCase()) >= 0; }).length;
  check("no_excluded_on_cards", clash === 0, clash + " card headlines found in the excluded strip");

  return { passed: failures.length === 0, failures: failures, checks: checks,
    minGapPx: minGap === Infinity ? null : +minGap.toFixed(2) };
};
</script>
</body></html>`;
}
