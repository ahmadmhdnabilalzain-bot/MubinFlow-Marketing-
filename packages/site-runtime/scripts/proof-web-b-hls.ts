// Runs the hls browser test with PROOF_DIR set (a made film packed by
// packHls, played in Chromium), then prints the numbers as plain lines
// for docs/verification/cm-b-hls.txt.
//   tsx scripts/proof-web-b-hls.ts <out-dir>
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const out = resolve(process.argv[2] ?? "../../lab/cap-map/web-b/cm-b-hls");
const r = spawnSync("npx", ["vitest", "run",
  "tests/web-b-hls.browser.test.ts"], {
  stdio: "inherit", env: { ...process.env, PROOF_DIR: out } });
if (r.status !== 0) process.exit(r.status ?? 1);

type Row = [number, number, string, number, number];
const n = JSON.parse(readFileSync(join(out, "numbers.json"), "utf8")) as
  Record<string, { series?: Row[]; slowKBps?: number; framesShown?: number }>;
const h = n["hlsjs-rungs"]!;
console.log(`hls.js: line cut to ${h.slowKBps} KB/s; ${h.framesShown} ` +
  "frames shown");
for (const [t, level, name, height, est] of h.series ?? []) {
  console.log(`  t=${String(t).padStart(6)} ms  level=${level}  ${name} ` +
    `(${height} px)  estimate=${est} bit/s`);
}
for (const k of ["phone-start", "native", "failed-stream", "held-en",
  "held-ar", "off-screen"]) console.log(`${k}: ${JSON.stringify(n[k])}`);
