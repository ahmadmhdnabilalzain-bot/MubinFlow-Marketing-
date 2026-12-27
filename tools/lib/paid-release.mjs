// The release of a send that went out with no known end, wherever its
// record lies. The door files it under the folder of the job it spends in,
// which need not be the order's own: every folder of the order that holds
// the record of that send lets one more go.
import fs from 'node:fs';
import path from 'node:path';
import { heldDirs } from './held-rows.mjs';
import { releasePaid } from './paid-call.mjs';
import { paidDirFor, paidJobsDir } from './paid-jobs.mjs';

/** The record folders that hold the send of `matter`. */
function holding(orderFile, job, matter) {
  const name = `${matter.replace(/^paid:/, '')}.json`;
  const dirs = [paidDirFor(path.dirname(orderFile)), paidJobsDir(),
    ...heldDirs(orderFile, job).map((d) => paidDirFor(d))];
  return [...new Set(dirs.map((d) => path.resolve(d)))]
    .filter((d) => fs.existsSync(path.join(d, name)));
}

/** `found`: the records of the send; none is nothing to release. `let`:
 * whether this call let one more go (`answer`: releasePaid). */
export function releaseSend(orderFile, job, matter, answer) {
  const found = holding(orderFile, job, matter);
  const went = found.map((d) => releasePaid(matter, d, answer));
  return { found: found.length, let: went.includes(true) };
}

export const NOTHING = 'Nothing could be released.';

/** A row whose release found nothing: kept, saying so, and handed up. */
export const stands = (r) => ({ ...r, at: new Date().toISOString(),
  handUp: (r.handUp ?? 0) + 1,
  why: r.why.includes(NOTHING) ? r.why : `${r.why} ${NOTHING}` });
