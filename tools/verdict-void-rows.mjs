// Puts every catalogue row that rests on a verdict made before the cut
// (org/verdict-void.json, LEDGER 4op) back to a gap that says "not
// judged (4op):", the old verdict kept as history only. Touches only the
// ours, gap and verdict fields. Idempotent.
//   node tools/verdict-void-rows.mjs [--check]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { voidRow } from './lib/verdict-void-rows.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const PARTS = ['a', 'b', 'c', 'd', 'd2', 'd3'];

/** Counts of the rows moved, by part; writes unless `check`. */
export function main(argv, base = root) {
  const check = argv.includes('--check');
  const moved = {};
  for (const part of PARTS) {
    const file = path.join(base, 'org/horizonx-catalogue', `${part}.json`);
    const rows = JSON.parse(fs.readFileSync(file, 'utf8'));
    const next = rows.map((r) => voidRow(base, r));
    const n = next.filter((r, i) => r !== rows[i]).length;
    if (n === 0) continue;
    moved[part] = n;
    if (!check) fs.writeFileSync(file, `${JSON.stringify(next, null, 1)}\n`);
  }
  const total = Object.values(moved).reduce((s, n) => s + n, 0);
  console.log(`${total} rows ${check ? 'rest' : 'were put back'} on a `
    + `void verdict ${JSON.stringify(moved)}`);
  return check && total > 0 ? 1 : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
