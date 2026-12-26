// The one held row of a broken paid answer: filed by the paid door itself,
// for every caller, on the second answer that could not be read. It goes
// into the order's folder, or beside the job where there is no order. The
// ask is later, not the end: the row's release, or the clock, asks again;
// the first answer that is read takes the row off.
import path from 'node:path';
import { fileHeldIn, rowGoneIn } from './held-file.mjs';
import { heldError, heldRow } from './held-row.mjs';
import { openRows } from './held-rows.mjs';

/** Files the row for `entry`, once; `next` is when it is asked again. */
export function fileRow(dir, c, entry, next) {
  if (!c.job) return;
  entry.matter ??= `answer ${c.step} ${path.basename(entry.file, '.json')
    .slice(0, 8)}`;
  fileHeldIn(dir, { order: c.job, matter: entry.matter, seat: c.role,
    why: `the answer in ${path.basename(entry.file)} cannot be used: two `
      + `runs ended in an error after it; it is asked again at ${new Date(
        next).toISOString()}, or when this row is released` });
}

/** Whether the row of `matter` has been released since it was filed. */
export const released = (dir, job, matter) => !openRows(
  path.join(dir, 'order.json'), job).some((r) => r.matter === matter);

export const rowOff = (dir, matter) => rowGoneIn(dir, matter);

/** The error that says the ask waits: the caller counts no try. */
export const later = (c, matter) => heldError(heldRow({ order: c.job,
  matter, seat: c.role, at: new Date().toISOString(),
  why: 'this answer is held and is asked again later' }));
