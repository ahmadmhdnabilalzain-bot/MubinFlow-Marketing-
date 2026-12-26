// The one question of every place where a ruling of "stands" would let a
// refused piece go on without two marks (may-lift.mjs, lift-ask.mjs):
// it lifts nothing. The ruling stays filed as the manager said it, the
// piece stays refused, and one row tells the Account Manager why and what
// the way out is. Nothing is bought.
import fs from 'node:fs';
import path from 'node:path';
import { fileHeld, fileHeldIn } from './held-file.mjs';
import { openRows } from './held-rows.mjs';
import { readOrderFile, writeOrderFile } from './hand-edit.mjs';
import { refusedWhy, silentDays, WAY_OUT, whyRefused }
  from './lift-words.mjs';

export { refusedWhy, silentDays, WAY_OUT, whyRefused };

function tellDaily(file, talk) {
  const days = silentDays(talk);
  if (!days) return;
  const order = readOrderFile(file);
  const row = (order.approvals ?? []).find((r) => r.kind === 'held'
    && r.matter === talk.id);
  if (!row || (row.handUp ?? 0) >= days) return;
  row.handUp = days;
  writeOrderFile(file, order);
}

/** True where a confirmed ruling would lift a refusal here: it does not.
 * The row goes to the order `file`, or to the job folder `dir` of job
 * `job`; a caller with neither files its own. `said`: the ruling lifts
 * (where "does not stand" is the lifting word, say so). */
export function keptRefused(talk, { file, dir, job } = {},
  said = talk?.stands === true) {
  // the one shared question (lift-ask.mjs) found two marks on the talk
  if (!said || talk.state !== 'confirmed' || talk.lifted === true
    || talk.lifted === 'own') {
    return false;
  }
  const row = { order: job, matter: talk.id, seat: talk.to,
    why: refusedWhy(talk) };
  const where = file ?? (dir && path.join(dir, 'order.json'));
  // the door's row says it already: a talk has one row
  const told = where && fs.existsSync(where) && openRows(where)
    .some((r) => r.matter === talk.id && r.why.includes(WAY_OUT));
  if (file) {
    if (!told) fileHeld(file, row);
    tellDaily(file, talk);
  } else if (dir && job && !told) fileHeldIn(dir, row);
  return true;
}
