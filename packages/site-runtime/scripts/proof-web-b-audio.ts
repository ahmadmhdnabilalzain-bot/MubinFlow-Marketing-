// Runs the audio browser test with PROOF_DIR set, then prints the
// numbers as plain lines for docs/verification/cm-b-audio.txt.
//   tsx scripts/proof-web-b-audio.ts <out-dir>
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const out = resolve(process.argv[2] ?? "../../lab/cap-map/web-b/cm-b-audio");
const r = spawnSync("npx", ["vitest", "run",
  "tests/web-b-audio.browser.test.ts"], {
  stdio: "inherit", env: { ...process.env, PROOF_DIR: out } });
if (r.status !== 0) process.exit(r.status ?? 1);

type N = Record<string, any>; // eslint-disable-line
const n = JSON.parse(readFileSync(join(out, "numbers.json"), "utf8")) as N;
const e = n["events"];
console.log("before toggle:", JSON.stringify(n["before-toggle"]));
console.log(`context: ${e.context.state} at ${e.context.rate} Hz`);
console.log("graph edges:", e.edges.join(" | "));
console.log("sources started (loop, seconds, at):");
for (const s of e.starts) console.log(`  ${s.loop} ${s.seconds.toFixed(3)} ` +
  `${s.at.toFixed(3)}`);
console.log(`bed level: rest ${e.bed.rest.toFixed(4)}, lowest while a cue ` +
  `sounded ${e.bed.low.toFixed(4)}, ${e.bed.samples} samples`);
console.log("report:", JSON.stringify(e.report));
console.log("toggled off:", JSON.stringify(n["toggled-off"]));
console.log("decode failure:", JSON.stringify(n["decode-failure"]));
console.log("reduced:", JSON.stringify(n["reduced"]));
console.log("arabic:", JSON.stringify(n["arabic"]));
