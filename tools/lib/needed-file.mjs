// A file a step must read to judge: cut, emptied, unreadable or gone, it
// is said aloud and the step is held with one row to the Account Manager.
// It never reads as "nothing there".
import fs from 'node:fs';
import path from 'node:path';
import { fileHeld, rowGone } from './held-file.mjs';

const MATTER = 'unreadable-files';

/** Why `file` cannot be read, or null. A `.json` must also parse. */
export function unreadOf(what, file) {
  try {
    const text = fs.readFileSync(path.resolve(file), 'utf8');
    if (!text.trim()) throw new Error('it is empty');
    if (file.endsWith('.json')) JSON.parse(text);
    return null;
  } catch (e) {
    return `unreadable: the ${what} ${file} cannot be read (${e.message})`;
  }
}

/** The filed record of `artifact` the steps read: the first with a file. */
export const filedFile = (order, artifact) => (order?.records ?? [])
  .find((r) => r.artifact === artifact && r.files?.[0])?.files[0];

/** The product features the order stores: `{ features, unread }`. */
export function featuresOf(order) {
  const file = order?.productFeatures?.file;
  if (!file) return { features: {}, unread: [] };
  const why = unreadOf('product features', file);
  if (why) return { features: {}, unread: [why] };
  const got = JSON.parse(fs.readFileSync(path.resolve(file), 'utf8'));
  return { features: got.features ?? {}, unread: [] };
}

/** Why a file the order names as a signed or stored fact cannot be read. */
export function unreadFaults(order) {
  return [
    ['signed website sheet', filedFile(order, 'website-brief')],
    ['client brief', filedFile(order, 'client-brief')],
    ['intake', order?.intake?.file],
    ['product features', order?.productFeatures?.file],
  ].filter(([, f]) => f).map(([w, f]) => unreadOf(w, f)).filter(Boolean);
}

/** One row on the order for `faults`; none left, the row goes. A run with
 * no order file or no job number only says it. */
export function holdFor(orderFile, job, faults) {
  if (!fs.existsSync(orderFile)) return faults;
  if (faults.length === 0) rowGone(orderFile, MATTER);
  else if (job) {
    fileHeld(orderFile, { order: job, matter: MATTER,
      seat: 'account-manager', why: faults.join('; ') });
  }
  return faults;
}
