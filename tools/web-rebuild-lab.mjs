// Rebuilds the six committed builds of lab/cap/web-orders with the
// build's own steps and no model call (W-WEB-FIX-SITE): the page each
// seat drafted is recovered from its built page, then the assembler, the
// form binding, the technical layer and the site hardening run on it
// again, and the site QA gate reads every page.
//   node --import tsx tools/web-rebuild-lab.mjs [set ...]
import fs from 'node:fs';
import path from 'node:path';
import { SETS } from './live/web-orders/sets.mjs';
import { rebuild } from './lib/web-rebuild.mjs';
import { typefaceOf } from './lib/site-typeface.mjs';
import { siteQaFaults } from './lib/site-qa.mjs';
import { siteFileFaults } from './lib/site-qa-files.mjs';

const ROOT = 'lab/cap/web-orders';
const names = process.argv.slice(2).length ? process.argv.slice(2)
  : fs.readdirSync(ROOT).filter((n) => SETS[n]).sort();
let bad = 0;
for (const n of names) {
  const dir = path.resolve(ROOT, n, 'order', 'build');
  const { origin, name } = SETS[n].standIn;
  // our own site keeps its own faces (5cu)
  const { faces } = typefaceOf({ typeface: { kind: 'picked', latin: 'inter',
    arabic: 'ibm-plex-sans-arabic', reason: 'our own' } }, { arabic: true });
  const r = await rebuild(dir, { origin, name, now: '2026-12-21',
    typeface: faces });
  const faults = [...await siteQaFaults(path.join(dir, 'index.html'),
    { handlers: ['site-forms'] }), ...siteFileFaults(dir)];
  bad += faults.length;
  process.stdout.write(`${n}: ${r.blocks.join(', ')}; runtime ${
    r.runtime.gzip} gzip; ${faults.length} faults\n`);
  for (const f of faults) process.stdout.write(`  ${f}\n`);
}
process.exit(bad ? 1 : 0);
