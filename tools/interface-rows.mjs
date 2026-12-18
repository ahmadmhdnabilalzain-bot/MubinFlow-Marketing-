// Writes the verdicts of tools/interface-beat.mjs into the catalogue
// (LEDGER 4oa): a row whose pair won moves from gap to ours, naming the
// code that does it and the verdict file; a row whose pair did not win
// stays a gap with the scores and the next change recorded. Only rows
// whose gap unit is w-hx-mcp-server are touched.
//   node tools/interface-rows.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { flat } from './lib/horizonx-catalogue.mjs';
import { normalisePair, pairRows, rowAfter, verdictPath }
  from './lib/interface-beat.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const C = path.join(root, 'org/horizonx-catalogue/c.json');

export function apply(rows, pairs, readVerdict) {
  const out = [...rows];
  const done = [];
  for (const p of pairs) {
    const v = readVerdict(p.id);
    if (!v) continue;
    for (const row of pairRows({ c: rows }, p.rows)) {
      if (flat(row.gap?.unit) !== 'w-hx-mcp-server') continue;
      out[rows.indexOf(row)] = rowAfter(row, p, v);
    }
    done.push(`${p.id}: ${v.outcome}`);
  }
  return { rows: out, done };
}

export function main() {
  const cfg = JSON.parse(fs.readFileSync(path.join(root,
    'org/interface-pairs.json'), 'utf8'));
  const rows = JSON.parse(fs.readFileSync(C, 'utf8'));
  const read = (id) => {
    const f = path.join(root, verdictPath(id));
    return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8'))
      : null;
  };
  const r = apply(rows, cfg.pairs.map(normalisePair), read);
  fs.writeFileSync(C, `${JSON.stringify(r.rows, null, 1)}\n`);
  console.log(r.done.join('\n'));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
