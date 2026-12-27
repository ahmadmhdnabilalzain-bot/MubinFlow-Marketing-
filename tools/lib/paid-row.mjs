// The one held row of a broken paid answer: filed by the paid door itself,
// for every caller, on the second answer that could not be used. It goes
// into the order's folder, or beside the job where there is no order. The
// ask is later, not the end: the row's release, or the clock, asks again;
// the first answer that is read takes the row off.
import path from 'node:path';
import { fileHeldIn, rowGoneIn } from './held-file.mjs';
import { heldError, heldRow } from './held-row.mjs';
import { openRows } from './held-rows.mjs';
import fs from 'node:fs';
import { due, entryOf, nextAt, onFile, save } from './paid-answer-record.mjs';

/** Runs cut with one question out before it is held for a person. */
const CUTS = 3;
const BROKE = 'cannot be used: two runs in a row could not use it or the '
  + 'one before';
const CUT = 'never came: runs stopped three times before an answer came';

/** Files the row for `entry`, once; `next` is when it is asked again. */
export function fileRow(dir, c, entry, next, what = BROKE) {
  if (!c.job) return;
  entry.matter ??= `answer ${c.step} ${path.basename(entry.file, '.json')
    .slice(0, 8)}`;
  const at = new Date(next).toISOString();
  rowGoneIn(dir, entry.matter);
  fileHeldIn(dir, { order: c.job, matter: entry.matter, seat: c.role,
    clock: true, next: at,
    why: `the answer in ${path.basename(entry.file)} ${what}; it is asked `
      + `again at ${at}, or when this row is released` });
}

/** An answer read and refused is never read back: the first is bought
 * anew at once, a later one by the clock. */
export function refuse(entry) {
  entry.refused = true;
  const again = entry.renewals > 0;
  if (again) fileRow(entry.dir, entry.c, entry, nextAt(entry));
  save(entry, !again || due(entry) ? 'suspect' : 'held');
}

/** Writes down the ask at `file` before it goes out: it counts whatever
 * comes back, and uses up a release. `undo` is for one that never left. */
export function sentMark(file, run, dir, c) {
  let had = fs.existsSync(file) ? onFile(file) : null;
  if (had?.state === 'spoken') had = null;
  const freed = had?.matter && released(dir, c.job, had.matter);
  // a cut run was no try: asking after it renews nothing
  const cut = had?.state === 'cut';
  const entry = { file, run, dir, c, ...(had
    && { renewals: cut ? had.renewals : (had.renewals ?? 0) + 1,
      renewedAt: cut ? had.renewedAt : Date.now(),
      cuts: freed ? undefined : had.cuts,
      matter: freed ? undefined : had.matter }) };
  save(entry, 'sent');
  entry.undo = () => (had ? save(entryOf(file, had.run, had), had.state)
    : save(entry, 'spoken'));
  return entry;
}

/** The record of an ask whose run died before anything came back: nothing
 * was read, so it is neither a try nor an unusable answer. After `CUTS` in
 * a row it waits for its clock or a release, with its row. */
export function diedAsking(file, run, rec, dir, c) {
  const entry = { ...entryOf(file, run, rec), dir, c,
    cuts: (rec.cuts ?? 0) + 1 };
  const held = entry.cuts >= CUTS;
  if (held) {
    Object.assign(entry, { renewals: Math.max(1, rec.renewals ?? 0),
      renewedAt: Date.now() });
    fileRow(dir, c, entry, nextAt(entry), CUT);
  }
  save(entry, held ? 'held' : 'cut');
  const { state, matter, renewals, renewedAt, cuts } = entry;
  return { ...rec, state, matter, renewals, renewedAt, cuts };
}

/** Whether the row of `matter` has been released since it was filed. */
export const released = (dir, job, matter) => !openRows(
  path.join(dir, 'order.json'), job).some((r) => r.matter === matter);

export const rowOff = (dir, matter) => rowGoneIn(dir, matter);

/** The error that says the ask waits: the caller counts no try. `silent`:
 * the last ask got no answer, and the error says so too. */
export const later = (c, matter, silent) => Object.assign(heldError(heldRow({
  order: c.job, matter, seat: c.role, at: new Date().toISOString(),
  why: 'this answer is held and is asked again later' })),
silent && { noAnswer: true });
