// LEDGER 4k: two paid takes of a generated picture or shot, over passes
// and restarts. Past them one more is bought only for one row a person
// writes in the order's `people/releases.json`, and the Account Manager is
// told once, in `people/held.json`, why the work is held.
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

/** Files that a work is held, once a talk. */
export function tellHeld(dir, talk, why) {
  const file = fileIn(dir, 'held.json');
  const rows = rowsIn(file);
  if (rows.some((r) => r.talk === talk)) return;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify([...rows, { talk,
    to: 'account-manager', why,
    on: new Date().toISOString().slice(0, 10) }], null, 1)}\n`);
}
