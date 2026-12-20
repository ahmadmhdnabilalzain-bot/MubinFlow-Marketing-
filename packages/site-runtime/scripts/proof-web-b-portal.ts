// Runs the portal's browser test with PROOF_DIR set, then prints the
// numbers as plain lines for docs/verification/cm-b-portal.txt.
//   tsx scripts/proof-web-b-portal.ts <out-dir>
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const out = resolve(process.argv[2] ?? "../../lab/cap-map/web-b/cm-b-portal");
const r = spawnSync("npx", ["vitest", "run",
  "tests/web-b-portal.browser.test.ts"], {
  stdio: "inherit", env: { ...process.env, PROOF_DIR: out } });
if (r.status !== 0) process.exit(r.status ?? 1);

type Row = { progress: number; page: number; orange: number; teal: number;
  magenta: number; frame: { cx: number; hw: number; hh: number;
  radius: number }; frameMs: number };
const n = JSON.parse(readFileSync(join(out, "numbers.json"), "utf8")) as {
  scroll: { rows: Row[]; diffs: Record<string, number> };
  filled: Record<string, number>;
  renderer: Record<string, unknown>; phone: Record<string, unknown>;
};
const f = (x: number) => x.toFixed(4);
for (const r of n.scroll.rows) {
  console.log(`progress ${r.progress}: page ${f(r.page)} orange ${f(r.orange)
  } teal ${f(r.teal)} magenta ${f(r.magenta)} | frame cx ${f(r.frame.cx)} hw ${
    f(r.frame.hw)} hh ${f(r.frame.hh)} radius ${f(r.frame.radius)} | ${
    r.frameMs.toFixed(2)} ms a frame`);
}
console.log("pixels differing between stops:", JSON.stringify(n.scroll.diffs));
console.log("covered view draws:", JSON.stringify(n.filled));
console.log("renderer:", JSON.stringify(n.renderer));
console.log("phone:", JSON.stringify(n.phone));
