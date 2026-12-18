// Settles every cursor-library row of the HorizonX catalogue from the
// verdict file: a row whose family's pair won is ours, with the verdict
// named; the rest stay gaps that record the latest scores.
//   node tools/cursors-rows.mjs [--check]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { latest, latestAny, settle, slugOf, UNIT } from
  './lib/cursor-rows.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const J = (...p) => path.join(root, ...p);
const read = (p) => JSON.parse(fs.readFileSync(J(p), 'utf8'));
const PARTS = ['d', 'd2', 'd3'];

/** The files that hold a cursor: its source file and the registry. */
export function filesOf(id) {
  const dir = 'packages/cursor-library/src/cursors';
  const own = fs.readdirSync(J(dir)).find((f) => f.endsWith('.ts')
    && f !== 'index.ts' && fs.readFileSync(J(dir, f), 'utf8')
      .includes(`id: "${id}"`));
  if (!own) throw new Error(`no source file defines ${id}`);
  return [`${dir}/${own}`, 'packages/cursor-library/catalogue.json'];
}

export function main(argv) {
  const pairs = read('org/cursor-pairs.json');
  const verdicts = read('org/cursor-verdicts.json');
  const next = read('org/cursor-next.json');
  let changed = 0;
  for (const part of PARTS) {
    const rel = `org/horizonx-catalogue/${part}.json`;
    const rows = read(rel);
    const out = rows.map((row) => {
      const mine = row.gap?.unit === UNIT || row.verdict?.file;
      if (!mine || row.family !== 'cursor') return row;
      const slug = slugOf(row), rep = pairs.families[slug];
      if (!rep) return row;
      const v = latest(verdicts, rep);
      return settle(row, { rep, verdict: v, voided: latestAny(verdicts,
        rep), files: filesOf(slug), next: (next[rep] ?? next['*']).join('') });
    });
    const text = `${JSON.stringify(out, null, 1)}\n`;
    if (text !== fs.readFileSync(J(rel), 'utf8')) {
      changed++;
      if (!argv.includes('--check')) fs.writeFileSync(J(rel), text);
    }
  }
  console.log(changed ? `rows updated in ${changed} part file(s)`
    : 'rows already settled');
  return argv.includes('--check') && changed ? 1 : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
