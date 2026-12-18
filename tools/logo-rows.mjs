// Moves the catalogue rows of the placeholder logo library and the
// brand packs by their verdict files (LEDGER 4oa): a win names its
// verdict file and leaves the gap list; a loss stays a gap with the
// scores and the next change. Idempotent.
//   node tools/logo-rows.mjs [--check] [--judged]
// Judging is on hold (LEDGER 4om, 4oj): without --judged every row is a
// gap marked "not judged (4oj)"; --judged applies the verdict files.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applyAll } from './lib/logo-rows.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');

export function main(argv) {
  const check = argv.includes('--check');
  let stale = 0;
  const hold = !argv.includes('--judged');
  for (const [part, o] of Object.entries(applyAll(root, hold))) {
    const now = fs.readFileSync(o.file, 'utf8');
    if (now === o.text) continue;
    stale++;
    if (!check) fs.writeFileSync(o.file, o.text);
    console.log(`${part}: ${o.changed} rows ${check ? 'would change'
      : 'changed'}`);
  }
  if (check && stale) {
    console.error('the catalogue is not in step with the verdicts: run '
      + 'node tools/logo-rows.mjs');
    return 1;
  }
  return 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
