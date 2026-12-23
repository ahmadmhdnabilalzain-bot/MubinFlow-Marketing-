// Runs the strands browser test with PROOF_DIR set, then prints the
// numbers as plain lines for docs/verification/cm-b-strands.txt.
//   tsx scripts/proof-web-b-strands.ts <out-dir>
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const out = resolve(process.argv[2] ?? "../../lab/cap-map/web-b/cm-b-strands");
const r = spawnSync("npx", ["vitest", "run",
  "tests/web-b-strands.browser.test.ts"], {
  stdio: "inherit", env: { ...process.env, PROOF_DIR: out } });
if (r.status !== 0) process.exit(r.status ?? 1);

type N = Record<string, Record<string, unknown>>;
const n = JSON.parse(readFileSync(join(out, "numbers.json"), "utf8")) as N;
for (const [k, v] of Object.entries(n)) {
  console.log(`${k}: ${JSON.stringify(v)}`);
}
