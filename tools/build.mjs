#!/usr/bin/env node
/**
 * Full build for the News Image 3 Dec 2026 rebuild.
 *   1. python3 tools/validate.py            (copy budgets, counts, dates)
 *   2. node tools/render.mjs               (Chromium -> 2048 -> 1024, QA)
 *   3. render a second time, compare SHA   (determinism of the build)
 *   4. run main.py twice, compare SHA      (determinism of the entrypoint)
 * Any failure exits non-zero. Outputs land in assets/entry.png + qa_report.json.
 */
import { execFileSync } from "node:child_process";
import { readFileSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dirname, resolve, join } from "node:path";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const WORK = resolve(ROOT, "..");
const sha = (p) => createHash("sha256").update(readFileSync(p)).digest("hex");

function run(cmd, args, opts = {}) {
  console.log("+ " + cmd + " " + args.join(" "));
  execFileSync(cmd, args, { stdio: "inherit", cwd: ROOT, ...opts });
}

// 1. data validation
run("python3", ["tools/validate.py"]);

// 2. first render
run("node", ["tools/render.mjs", join(WORK, "render-2048-a.png"), join(ROOT, "assets", "entry.png"), join(ROOT, "qa_report.json")]);
const shaA = sha(join(ROOT, "assets", "entry.png"));
console.log("build run A sha256=" + shaA);

// 3. second render (determinism)
run("node", ["tools/render.mjs", join(WORK, "render-2048-b.png"), join(WORK, "entry-b.png"), join(WORK, "qa-report-b.json")]);
const shaB = sha(join(WORK, "entry-b.png"));
console.log("build run B sha256=" + shaB);
if (shaA !== shaB) {
  console.error("FAIL: two builds are not byte-identical");
  process.exit(1);
}
console.log("DETERMINISM OK: two builds byte-identical");

// 4. main.py twice (the entrypoint the kit runs)
for (const d of ["out-a", "out-b"]) {
  const dir = join(WORK, d);
  if (existsSync(dir)) rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  run("python3", ["main.py"], { env: { ...process.env, MAKEFUN_OUTPUT_DIR: dir } });
}
const shaOutA = sha(join(WORK, "out-a", "entry.png"));
const shaOutB = sha(join(WORK, "out-b", "entry.png"));
console.log("main.py run A sha256=" + shaOutA);
console.log("main.py run B sha256=" + shaOutB);
if (shaOutA !== shaA || shaOutB !== shaA) {
  console.error("FAIL: main.py output differs from assets/entry.png");
  process.exit(1);
}
console.log("MAIN.PY OK: two runs byte-identical and equal to assets/entry.png");
console.log("BUILD OK: assets/entry.png sha256=" + shaA);
