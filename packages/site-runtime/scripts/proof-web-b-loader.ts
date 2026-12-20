// Runs the loader's browser test with PROOF_DIR set, then prints the
// numbers as plain lines for docs/verification/cm-b-loader.txt.
//   tsx scripts/proof-web-b-loader.ts <out-dir>
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const out = resolve(process.argv[2] ?? "../../lab/cap-map/web-b/cm-b-loader");
const r = spawnSync("npx", ["vitest", "run",
  "tests/web-b-loader.browser.test.ts"], {
  stdio: "inherit", env: { ...process.env, PROOF_DIR: out } });
if (r.status !== 0) process.exit(r.status ?? 1);

type Row = [number, number, number];
const n = JSON.parse(readFileSync(join(out, "numbers.json"), "utf8")) as
  Record<string, { reason?: string; elapsedMs?: number; samples?: Row[] }>;
for (const k of ["throttled-600", "throttled-250"]) {
  const v = n[k]!;
  console.log(`${k}: ${v.reason} at ${v.elapsedMs} ms`);
  for (const [t, bytes, share] of v.samples ?? []) {
    console.log(`  t=${String(t).padStart(5)} ms  bytes=${String(bytes)
      .padStart(8)}  share=${share.toFixed(4)}`);
  }
}
