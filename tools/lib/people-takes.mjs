// LEDGER 4k: two paid takes of a generated picture or shot, over passes
// and restarts. Past them one more is bought only for one row a person
// writes in the order's `people/releases.json`, and the Account Manager is
// told once, in `people/held.json`, why the work is held.
import { keptJson } from './needed-file.mjs';
import { heldList, writeList } from './held-list.mjs';
import { heldRow } from './held-row.mjs';
import { writeAtomic } from './atomic-write.mjs';
import { withFile } from './file-lock.mjs';
import { openRows } from './held-rows.mjs';
import { atHome, fromList } from './talk-home.mjs';
import { talkRow } from './talk-row.mjs';
import fs from 'node:fs';
import path from 'node:path';

await import('./ts-load.mjs');
const { MARKETING_MAKE_LIMITS } = await import(
  '../../packages/contract/src/marketing-tools-make.ts');

/** The contract's own attempts of one asset. */
export const TAKES = MARKETING_MAKE_LIMITS.attemptsMax;
const fileIn = (dir, name) => path.join(dir, 'people', name);
const rowsIn = (file) => keptJson(file, 'kept record of refused takes',
  { dir: path.dirname(path.dirname(file)) }) ?? [];

export { releasesOf } from './picture-identity.mjs';

/** The row already filed on `matter`, or undefined. */
export const heldFor = (dir, matter) => (heldList(fileIn(dir, 'held.json'))
  ?? []).find((r) => r.matter === matter || r.matter === 'held.json');

/** The takes made on a ruling that the judge still refused, in all runs. */
export const ruledRefusals = (dir, talk) => rowsIn(fileIn(dir,
  'ruled.json')).filter((r) => r.talk === talk);

export function refuseRuled(dir, talk, version, words) {
  const file = fileIn(dir, 'ruled.json');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  withFile(file, () => writeAtomic(file, `${JSON.stringify(
    [...rowsIn(file), { talk, version, words }], null, 1)}\n`));
}

/** The row the talk door filed on this work's talk (`matter`, or a later
 * talk `matter#n`). */
const doorRow = (dir, matter, order) => openRows(
  path.join(dir, 'order.json'), order).find((r) => (r.matter === matter
  || r.matter.startsWith(`${matter}#`))
  && r.why.startsWith(`Talk ${r.matter} is held: `));

/** Hands the step's reason to the door through the talk's home: its row
 * says it after the door's own sentence. */
function withReason(dir, matter, order, row, talks, reason) {
  const talk = talks?.find((t) => t.id === row.matter);
  if (!talk) return row;
  const own = atHome([talk], { dir, job: order, reason });
  fromList(own, talk);
  talkRow(talk);
  return doorRow(dir, matter, order) ?? row;
}

/** The row a held work ends on. A held talk has the door's row and no
 * second one, told why; a hold for another reason files its own, one a
 * matter. Where what is true has changed, the row says it now, keeps what
 * it said before in `history` and takes a new time: news to the alarm. */
export function tellHeld(dir, matter, why, order,
  seat = 'quality-reviewer', talks, more = {}) {
  const door = doorRow(dir, matter, order);
  if (door) return withReason(dir, matter, order, door, talks, why);
  const file = fileIn(dir, 'held.json');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  return withFile(file,
    () => fileRow(file, { matter, why, order, seat, more }));
}

/** The work's own row in `file`, read and written under its lock. */
function fileRow(file, { matter, why, order, seat, more }) {
  const rows = heldList(file, order) ?? [];
  const had = rows.find((r) => r.matter === matter);
  const now = { ...heldRow({ order, matter, seat, why,
    at: new Date().toISOString() }), ...more };
  if (had && had.why === now.why && had.seat === seat) return had;
  const row = had ? { ...had, ...now, history: [...had.history ?? [],
    { why: had.why, at: had.at }] } : now;
  const all = had ? rows.map((r) => (r === had ? row : r)) : [...rows, row];
  writeList(file, all);
  return row;
}
