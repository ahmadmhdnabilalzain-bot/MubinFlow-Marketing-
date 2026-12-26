// LEDGER 4k: two paid takes of a generated picture or shot, over passes
// and restarts. Past them one more is bought only for one row a person
// writes in the order's `people/releases.json`, and the Account Manager is
// told once, in `people/held.json`, why the work is held.
import { heldList, writeList } from './held-list.mjs';
import { heldRow } from './held-row.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { withFile } from './file-lock.mjs';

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
  writeAtomic(file, `${JSON.stringify([...rowsIn(file),
    { talk, version, words }], null, 1)}
`);
}

/** Files that a work is held, one row a talk; `matter` is the talk's id.
 * Where what is true has changed, the row says it now, keeps what it said
 * before in `history` and takes a new time, which is news to the alarm. */
export function tellHeld(dir, matter, why, order,
  seat = 'quality-reviewer') {
  const file = fileIn(dir, 'held.json');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  return withFile(file, () => fileRow(file, { matter, why, order, seat }));
}

/** The work's own row in `file`, read and written under its lock. */
function fileRow(file, { matter, why, order, seat }) {
  const rows = heldList(file, order) ?? [];
  const had = rows.find((r) => r.matter === matter);
  const now = heldRow({ order, matter, seat, why,
    at: new Date().toISOString() });
  if (had && had.why === now.why && had.seat === seat) return had;
  const row = had ? { ...had, ...now, history: [...had.history ?? [],
    { why: had.why, at: had.at }] } : now;
  const all = had ? rows.map((r) => (r === had ? row : r)) : [...rows, row];
  writeList(file, all);
  return row;
}
