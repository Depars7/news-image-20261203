/**
 * Scene registry for the News Image 3 Dec 2026 v3 (HTML+Chromium).
 *
 * v3 replaces the v2 inline-SVG scenes with Agnes-generated editorial
 * illustrations (Belp's order: "generate image pakai agnes"). Each scene is
 * a 2K 21:9 Agnes image (agnes-image-2.5-flash), visually verified, then
 * downscaled with Pillow LANCZOS to 800px wide and stored under
 * assets/scenes/. The registry (tools/scenes.json) records, per scene, the
 * file path, the exact prompt and the provider that produced the winning
 * take, so scenes are reusable on future days.
 *
 * Display: the scene box is wider than the image (lead 326x96 = 3.40:1,
 * secondary 243x64 = 3.80:1, image 21:9 = 2.33:1), so the <img> uses
 * object-fit:cover and crops top/bottom. Every prompt therefore puts the
 * main subject in the vertical middle band and keeps the top-right corner
 * calm for the fact badge (90x22px clear zone) and the top-left calm for
 * the number disc. No text inside any image (generated text garbles);
 * the one exception, the metro "M" sign in building_strike, was verified
 * to render as a clean single letter.
 *
 * renderScene(name, w, h) returns an <img> filling a w x h box.
 * The file URL is relative to tools/.page.html, i.e. ../assets/scenes/.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve, join } from "node:path";

const REGISTRY_PATH = resolve(dirname(fileURLToPath(import.meta.url)), "scenes.json");

let registry = null;
function loadRegistry() {
  if (!registry) registry = JSON.parse(readFileSync(REGISTRY_PATH, "utf8"));
  return registry;
}

/** Render a scene as an <img> filling a w x h box (object-fit:cover). */
export function renderScene(name, w, h) {
  const reg = loadRegistry();
  const entry = reg[name];
  if (!entry) throw new Error(`unknown scene: ${name}`);
  const src = "../" + entry.file;
  return `<img src="${src}" width="${w}" height="${h}" alt="" style="display:block;width:100%;height:100%;object-fit:cover;" />`;
}

/** List all registered scene names (used by the validator smoke test). */
export function sceneNames() {
  return Object.keys(loadRegistry());
}
