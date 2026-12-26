// The one reader and writer of a held.json. A list nobody can read never
// counts as "nothing held": it is kept beside itself under another name,
// and in its place stands one row for the Account Manager, which holds the
// order it lies in and no other.
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { heldRow } from './held-row.mjs';
import { parseJson } from './own-record.mjs';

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
    return o.jobNumber ?? o.orderId ?? path.basename(dir);
  } catch {
    return path.basename(dir);
  }
}

/** Copied first, then replaced in one step: a cut run leaves the bad list
 * or the row, never neither. */
function setAside(file, why, job) {
  const aside = `${file}.unreadable-${Date.now()}`;
  try {
    fs.copyFileSync(file, aside);
  } catch {
    // a list that cannot even be copied is moved aside as it stands
    fs.renameSync(file, aside);
  }
  const rows = [heldRow({ order: job ?? jobOf(file), matter: 'held.json',
    seat: 'account-manager', at: new Date().toISOString(),
    why: `the held list could not be read and is kept as ${
      path.basename(aside)}; this order waits for a person (${why})` })];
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
    return setAside(file, e.message, job);
  }
  try {
    return parseJson(text);
  } catch (e) {
    return setAside(file, e.message, job);
  }
}
