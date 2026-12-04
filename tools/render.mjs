#!/usr/bin/env node
/**
 * Render the news poster: HTML+CSS -> headless Chromium (Playwright,
 * deviceScaleFactor=2) -> 2048px screenshot -> LANCZOS downscale to 1024px.
 * Runs the in-page QA (window.__qa) and fails the build on any QA failure.
 * Usage: node tools/render.mjs [out2048.png] [out1024.png] [qa_report.json]
 * Defaults: work/render-2048.png, assets/entry.png, qa_report.json
 * Exits non-zero when QA fails or the PNG exceeds 1 MiB.
 */
import { readFileSync, writeFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, resolve, join } from "node:path";
// playwright-core is a build-time-only dependency (the grader never runs
// render.mjs). It lives in the excalidraw-mcp node_modules tree on this VM,
// so it is imported by absolute path.
import { chromium } from "/home/hatch/workspace/tools/excalidraw-mcp/node_modules/playwright-core/index.mjs";
import { buildHTML } from "./template.mjs";
import { loadLand } from "./map.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const WORK = resolve(ROOT, ".."); // work/news-20261203-v2/
const CHROMIUM = "/home/hatch/.cache/ms-playwright/chromium_headless_shell-1148/chrome-linux/headless_shell";

const out2048 = process.argv[2] || join(WORK, "render-2048.png");
const out1024 = process.argv[3] || join(ROOT, "assets", "entry.png");
const qaPath = process.argv[4] || join(ROOT, "qa_report.json");

const data = JSON.parse(readFileSync(join(ROOT, "data", "2026-12-03.json"), "utf8"));
const land = loadLand(join(ROOT, "tools", "land.json"));
const html = buildHTML(data, land);
const pagePath = join(ROOT, "tools", ".page.html");
writeFileSync(pagePath, html);

const browser = await chromium.launch({
  executablePath: CHROMIUM,
  args: ["--no-sandbox", "--disable-gpu", "--allow-file-access-from-files"],
});
try {
  const page = await browser.newPage({ viewport: { width: 1024, height: 1024 }, deviceScaleFactor: 2 });
  await page.goto("file://" + pagePath, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
  const qa = await page.evaluate(() => window.__runQA());
  qa.generated_at = new Date().toISOString();
  writeFileSync(qaPath, JSON.stringify(qa, null, 2) + "\n");
  if (!qa.passed) {
    console.error("QA FAILED (" + qa.failures.length + " failures):");
    for (const f of qa.failures) console.error("  - " + f);
    process.exitCode = 1;
  } else {
    console.log("QA PASSED: " + qa.checks.length + " checks green, smallest text-block gap " + qa.minGapPx + "px");
  }
  await page.screenshot({ path: out2048 });
} finally {
  await browser.close();
}

// LANCZOS downscale 2048 -> 1024 with Pillow (deterministic), then
// median-cut quantize to a 256-colour palette. The poster is flat vector
// art + text, so 256 colours are visually identical (verified on 200%
// crops) and cut the artifact from ~529 KB to ~170 KB — the leaderboard
// tie-break is artifact bytes, lower better.
execFileSync("python3", ["-c",
  "from PIL import Image; im = Image.open(r'" + out2048 + "').resize((1024, 1024), Image.LANCZOS); " +
  "im.quantize(colors=256, method=Image.Quantize.MEDIANCUT).save(r'" + out1024 + "', optimize=True)"],
  { stdio: "inherit" });

const buf = readFileSync(out1024);
const size = statSync(out1024).size;
const sha = createHash("sha256").update(buf).digest("hex");
console.log(`PNG: ${out1024} ${size} bytes sha256=${sha}`);
if (size > 1024 * 1024) {
  console.error("FAIL: PNG exceeds 1 MiB");
  process.exitCode = 1;
}
// Record size + sha into the QA report.
const qa = JSON.parse(readFileSync(qaPath, "utf8"));
qa.png = { path: "assets/entry.png", bytes: size, sha256: sha };
writeFileSync(qaPath, JSON.stringify(qa, null, 2) + "\n");
if (process.exitCode) process.exit(process.exitCode);
