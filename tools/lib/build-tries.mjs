// The paid tries of a build step, counted on the order under `key`
// (buildMatchTries or barTries). Each is filed before it is paid for, so a
// failed or unconnected one counts and a crash never pays it again free.
import { buildRecordOf } from './build-folder.mjs';
import { readOrderFile as readOrder, writeOrderFile as writeOrder }
  from './hand-edit.mjs';
import { uae } from './make-util.mjs';

const list = (v) => (Array.isArray(v) ? v : []);

export function noteTry(file, key, kind) {
  const order = readOrder(file);
  writeOrder(file, { ...order, [key]: [...list(order[key]),
    { kind, record: buildRecordOf(order).stamp, at: uae(Date.now()) }] });
}

export const triedCount = (order, key, kind, stamp) => list(order[key])
  .filter((t) => t.kind === kind && (!stamp || t.record === stamp)).length;

/** What was tried since a release (marked 'round') gave all anew. */
function since(file, key) {
  const all = list(readOrder(file)[key]);
  return all.slice(all.findLastIndex((t) => t.kind === 'round') + 1);
}

/** True where a round of ruled builds ended: nothing more is bought until
 * the next release, by repair or by ruling. */
export const spentSince = (file, key) =>
  since(file, key).some((t) => t.kind === 'spent');

export const repairsSince = (file, key, most) => !spentSince(file, key)
  && since(file, key).filter((t) => t.kind === 'repair').length < most;
