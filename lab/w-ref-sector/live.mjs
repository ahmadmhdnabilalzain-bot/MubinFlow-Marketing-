// Live run of the sector lookup (LEDGER 4oq): the real tool on the real
// evidence file, two made-up jobs. "Before" is what an agent read with no
// sector (every reference of the kind); "after" is the lookup by sector.
// Characters are those of the evidence text an agent would open.
import fs from 'node:fs';
import {
  rawEvidenceNow, referencesFor, sectorNote,
} from '../../tools/lib/reference-index.mjs';

const raw = rawEvidenceNow();
const byId = new Map(raw.entries.map((e) => [e.id, e]));
const chars = (ids) => ids.reduce((n, id) =>
  n + JSON.stringify(byId.get(id)).length, 0);
const jobs = [
  { job: 'Dubai dental clinic, home page', kind: 'page',
    sector: 'health' },
  { job: 'Dubai dental clinic, home page layout only', kind: 'page',
    sector: 'health', aspect: 'layout' },
  { job: 'Abu Dhabi restaurant, Instagram post', kind: 'post',
    sector: 'food-drink' },
  { job: 'Abu Dhabi restaurant, website page', kind: 'page',
    sector: 'food-drink' },
];
const out = [`Run of ${new Date().toISOString()}, no model call, USD 0.`];
let all = 0; let few = 0;
for (const j of jobs) {
  const b = referencesFor({ kind: j.kind, aspect: j.aspect }, raw);
  const a = referencesFor(j, raw);
  const cb = chars(b.ids);
  const ca = chars(a.ids);
  all += cb; few += ca;
  out.push('', `${j.job} (kind ${j.kind}, sector ${j.sector}`
    + `${j.aspect ? `, aspect ${j.aspect}` : ''})`,
  `  before: ${b.ids.length} references, ${b.pictures.length} pictures, `
    + `${cb} characters; ${sectorNote(undefined, 0)}`,
  `  after:  ${a.ids.length} references, ${a.pictures.length} pictures, `
    + `${ca} characters; ${sectorNote(j.sector, a.ids.length)}`,
  `  returned: ${a.ids.join(', ')}`);
}
out.push('', `all four jobs: ${all} characters before, ${few} after `
  + `(${Math.round(100 * (1 - few / all))}% less)`);
fs.writeFileSync(new URL('live-run.txt', import.meta.url),
  out.join('\n') + '\n');
console.log(out.join('\n'));
