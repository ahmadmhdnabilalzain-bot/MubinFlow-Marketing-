// Runs the AR block's browser test with PROOF_DIR set, then prints the
// states it recorded as plain lines for docs/verification/cm-b-ar.txt.
//   tsx scripts/proof-web-b-ar.ts <out-dir>
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const out = resolve(process.argv[2] ?? "../../lab/cap-map/web-b/cm-b-ar");
const r = spawnSync("npx", ["vitest", "run",
  "tests/web-b-ar.browser.test.ts"], {
  stdio: "inherit", env: { ...process.env, PROOF_DIR: out } });
if (r.status !== 0) process.exit(r.status ?? 1);

interface Row {
  form?: string; state?: string; modes?: string[]; defined?: boolean;
  loaded?: boolean; canAr?: boolean | null; note?: string;
  attrs?: Record<string, string | null>; pressed?: unknown[];
  btn?: { shown: boolean; text: string } | null; fetched?: string[];
}
const n = JSON.parse(readFileSync(join(out, "numbers.json"), "utf8")) as
  Record<string, Row>;
for (const [k, v] of Object.entries(n)) {
  console.log(`${k}: form=${v.form} state=${v.state} modes=[${(v.modes ??
    []).join(",")}] defined=${v.defined} loaded=${v.loaded} canAR=${
    v.canAr} button=${v.btn ? `${v.btn.shown ? "shown" : "hidden"} "${
    v.btn.text}"` : "none"} note="${v.note ?? ""}" ar-modes=${
    v.attrs?.["ar-modes"] ?? "-"} pressed=${JSON.stringify(v.pressed ??
    [])}`);
}
