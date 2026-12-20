// Runs the screen's browser test with PROOF_DIR set, then prints the
// numbers as plain lines for docs/verification/cm-b-screen.txt.
//   tsx scripts/proof-web-b-screen.ts <out-dir>
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const out = resolve(process.argv[2] ?? "../../lab/cap-map/web-b/cm-b-screen");
const r = spawnSync("npx", ["vitest", "run",
  "tests/web-b-screen.browser.test.ts"], {
  stdio: "inherit", env: { ...process.env, PROOF_DIR: out } });
if (r.status !== 0) process.exit(r.status ?? 1);

const n = JSON.parse(readFileSync(join(out, "numbers.json"), "utf8")) as
  Record<string, Record<string, unknown>>;
for (const [k, v] of Object.entries(n)) {
  console.log(`${k}: ${JSON.stringify(v)}`);
}
