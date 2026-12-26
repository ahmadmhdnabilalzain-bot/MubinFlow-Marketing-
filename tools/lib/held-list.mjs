// The one reader and writer of a held.json. A list nobody can read never
// counts as "nothing held": it is kept beside itself under another name,
// and in its place stands one row for the Account Manager, which holds the
// order it lies in and no other.
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { heldRow } from './held-row.mjs';

export const writeList = (file, rows) => {
  writeAtomic(file, `${JSON.stringify(rows, null, 1)}\n`);
};

/** The job number of the order whose folder `file` lies in; a list may
 * lie one folder down, in `people/`. */
function jobOf(file) {
  let dir = path.dirname(path.resolve(file));
  if (path.basename(dir) === 'people') dir = path.dirname(dir);
  try {
    const o = JSON.parse(fs.readFileSync(path.join(dir, 'order.json')));
    return o.jobNumber ?? o.orderId ?? null;
  } catch {
    return null;
  }
}

/** Copied first, then replaced in one step: a cut run leaves the bad list
 * or the row, never neither. */
function setAside(file, why, job) {
  const aside = `${file}.unreadable-${Date.now()}`;
  fs.copyFileSync(file, aside);
  const order = job ?? jobOf(file);
  // no order to hold: the row says where it lies and guesses no job
  const row = heldRow({ order: order ?? 'none', matter: 'held.json',
    seat: 'account-manager', at: new Date().toISOString(),
    why: `the held list could not be read and is kept as ${
      order ? path.basename(aside) : aside}; ${order ? 'this order waits'
      : 'it waits'} for a person (${why})` });
  const rows = [{ ...row, order }];
  writeList(file, rows);
  return rows;
}

/** The parsed list; null where there is none. */
export function heldList(file, job) {
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (e) {
    if (e.code === 'ENOENT') return null;
    throw e;
  }
  try {
    return JSON.parse(text);
  } catch (e) {
    return setAside(file, e.message, job);
  }
}
