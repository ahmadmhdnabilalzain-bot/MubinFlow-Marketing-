// LEDGER 4k: two paid takes of a generated picture or shot, over passes
// and restarts. Past them one more is bought only for one row a person
// writes in the order's `people/releases.json`, and the Account Manager is
// told once, in `people/held.json`, why the work is held.
import { heldList, writeList } from './held-list.mjs';
import { heldRow } from './held-row.mjs';
import { withFile } from './file-lock.mjs';
import fs from 'node:fs';
import path from 'node:path';

await import('./ts-load.mjs');
const { MARKETING_MAKE_LIMITS } = await import(
  '../../packages/contract/src/marketing-tools-make.ts');

/** The contract's own attempts of one asset. */
export const TAKES = MARKETING_MAKE_LIMITS.attemptsMax;
const fileIn = (dir, name) => path.join(dir, 'people', name);
const rowsIn = (file) => (fs.existsSync(file)
  ? JSON.parse(fs.readFileSync(file, 'utf8')) : []);

/** The releases a person wrote for one talk: rows { talk, by, on, take? },
 * `take` being 'change' (the default), 'fresh' or 'faceless'. */
export const releasesOf = (dir, talk) => rowsIn(fileIn(dir,
  'releases.json')).filter((r) => r.talk === talk && r.by?.trim()
  && r.on?.trim());

/** The row already filed on `matter`, or undefined. */
export const heldFor = (dir, matter) => (heldList(fileIn(dir, 'held.json'))
  ?? []).find((r) => r.matter === matter || r.matter === 'held.json');

/** The takes made on a ruling that the judge still refused, in all runs. */
export const ruledRefusals = (dir, talk) => rowsIn(fileIn(dir,
  'ruled.json')).filter((r) => r.talk === talk);

export function refuseRuled(dir, talk, version, words) {
  const file = fileIn(dir, 'ruled.json');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify([...rowsIn(file),
    { talk, version, words }], null, 1)}
`);
}

/** Files that a work is held, once a talk; `matter` is the talk's id. */
export function tellHeld(dir, matter, why, order,
  seat = 'quality-reviewer', more = {}) {
  // read and written under the one lock: two processes lose no row
  return withFile(fileIn(dir, 'held.json'), () => {
    const file = fileIn(dir, 'held.json');
    const rows = heldList(file, order) ?? [];
    const had = rows.find((r) => r.matter === matter);
    if (had) return had;
    const row = { ...heldRow({ order, matter, seat, why,
      at: new Date().toISOString() }), ...more };
    fs.mkdirSync(path.dirname(file), { recursive: true });
    writeList(file, [...rows, row]);
    return row;
  });
}
