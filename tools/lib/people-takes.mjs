// LEDGER 4k: two paid takes of a generated picture or shot, over passes
// and restarts. Past them one more is bought only for one row a person
// writes in the order's `people/releases.json`, and the Account Manager is
// told once, in `people/held.json`, why the work is held.
import { heldRow } from './held-row.mjs';
import { openRows } from './held-rows.mjs';
import { createHash } from 'node:crypto';
import { writeAtomic } from './atomic-write.mjs';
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
  'releases.json')).filter((r) => (r.talk === talk
  || r.talk?.startsWith(`${talk}#`)) && r.by?.trim()
  && r.on?.trim());

/** The row already filed on `matter`, or undefined. */
export const heldFor = (dir, matter) => rowsIn(fileIn(dir, 'held.json'))
  .find((r) => r.matter === matter);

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

const sha = (x) => createHash('sha256').update(x).digest('hex')
  .slice(0, 12);

/** Everything a picture is made from, in one line: the key of its talk and
 * of its takes on file. */
export const pictureKey = ({ model = '', ratio, words, uploads = [] }) =>
  `${model} ${ratio} ${words} ${uploads.map((u) => sha(u.bytes)).join()}`;

const refusedAt = (dir, talk, ext) => fileIn(dir,
  `refused-${sha(talk)}.${ext}`);

/** The take last refused on this work and what was wrong with it: what the
 * maker of a take under a ruling is given. One that may show someone under
 * age is never kept. */
export function keepRefused(dir, talk, { bytes, prompt, why }) {
  fs.mkdirSync(path.join(dir, 'people'), { recursive: true });
  writeAtomic(refusedAt(dir, talk, 'png'), bytes);
  writeAtomic(refusedAt(dir, talk, 'json'), JSON.stringify({ prompt, why }));
}

/** { bytes, prompt, why } of the take last refused, or undefined. */
export function refusedTake(dir, talk) {
  const file = refusedAt(dir, talk, 'json');
  if (!fs.existsSync(file)) return undefined;
  return { ...JSON.parse(fs.readFileSync(file, 'utf8')),
    bytes: fs.readFileSync(refusedAt(dir, talk, 'png')) };
}

/** The row the talk door filed on this work's talk (`matter`, or a later
 * talk `matter#n`). */
const doorRow = (dir, matter, order) => openRows(
  path.join(dir, 'order.json'), order).find((r) => (r.matter === matter
  || r.matter.startsWith(`${matter}#`))
  && r.why.startsWith(`Talk ${r.matter} is held: `));

/** The row a held work ends on. A held talk has the door's row and no
 * second one; a hold for another reason files its own, once a matter. */
export function tellHeld(dir, matter, why, order,
  seat = 'quality-reviewer') {
  const door = doorRow(dir, matter, order);
  if (door) return door;
  const file = fileIn(dir, 'held.json');
  const rows = rowsIn(file);
  const had = rows.find((r) => r.matter === matter);
  if (had) return had;
  const row = heldRow({ order, matter, seat, why,
    at: new Date().toISOString() });
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify([...rows, row], null, 1)}\n`);
  return row;
}
