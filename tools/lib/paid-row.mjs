// The one held row of a broken paid answer: filed by the paid door itself,
// for every caller, on the second answer that could not be used. It goes
// into the order's folder, or beside the job where there is no order. The
// ask is later, not the end: the row's release, or the clock, asks again;
// the first answer that is read takes the row off.
import path from 'node:path';
import { fileHeldIn, rowGoneIn } from './held-file.mjs';
import { heldError, heldRow } from './held-row.mjs';
import { openRows } from './held-rows.mjs';
import { due, nextAt, save } from './paid-record.mjs';

/** Files the row for `entry`, once; `next` is when it is asked again. */
export function fileRow(dir, c, entry, next) {
  if (!c.job) return;
  entry.matter ??= `answer ${c.step} ${path.basename(entry.file, '.json')
    .slice(0, 8)}`;
  const at = new Date(next).toISOString();
  rowGoneIn(dir, entry.matter);
  fileHeldIn(dir, { order: c.job, matter: entry.matter, seat: c.role,
    clock: true, next: at,
    why: `the answer in ${path.basename(entry.file)} cannot be used: two runs `
      + `in a row could not use it or the one before; it is asked again at ${
        at}, or when this row is released` });
}

/** A refused answer is never read back, and counts like one that broke a
 * run: the first is bought anew at once, a later one by the clock. */
export function refuse(entry) {
  entry.refused = true;
  const again = entry.renewals > 0;
  if (again) fileRow(entry.dir, entry.c, entry, nextAt(entry));
  save(entry, !again || due(entry) ? 'suspect' : 'held');
}

/** Whether the row of `matter` has been released since it was filed. */
export const released = (dir, job, matter) => !openRows(
  path.join(dir, 'order.json'), job).some((r) => r.matter === matter);

export const rowOff = (dir, matter) => rowGoneIn(dir, matter);

/** The error that says the ask waits: the caller counts no try. */
export const later = (c, matter) => heldError(heldRow({ order: c.job,
  matter, seat: c.role, at: new Date().toISOString(),
  why: 'this answer is held and is asked again later' }));
