// Runs the keys browser test with PROOF_DIR set, then prints the
// numbers as plain lines for docs/verification/cm-b-keys.txt.
//   tsx scripts/proof-web-b-keys.ts <out-dir>
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const out = resolve(process.argv[2] ?? "../../lab/cap-map/web-b/cm-b-keys");
const r = spawnSync("npx", ["vitest", "run",
  "tests/web-b-keys.browser.test.ts"], {
  stdio: "inherit", env: { ...process.env, PROOF_DIR: out } });
if (r.status !== 0) process.exit(r.status ?? 1);

type Seen = Record<string, Record<string, { opacity: number; ty: number;
  sx: number }>>;
const n = JSON.parse(readFileSync(join(out, "numbers.json"), "utf8")) as
  Record<string, unknown>;
console.log(`worst native vs motion gap: ${n["worstNativeVsMotion"]}`);
const nat = n["native"] as Seen;
for (const f of Object.keys(nat)) {
  const row = Object.entries(nat[f]!).map(([id, v]) =>
    `${id} o${v.opacity} y${v.ty} x${v.sx}`).join(" | ");
  console.log(`scroll ${f}: ${row}`);
}
for (const k of ["frames-native", "frames-motion"]) {
  const d = n[k] as Record<string, number>;
  console.log(`${k} differing pixels: ` + Object.entries(d)
    .map(([p, c]) => `${p}=${c}`).join(" "));
}
console.log(`refused: ${n["refused"]}`);
console.log(`still: ${JSON.stringify(n["still"])}`);
