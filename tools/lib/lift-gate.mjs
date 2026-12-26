// The one question of every place where a ruling of "stands" would let a
// refused piece go on without two marks (may-lift.mjs, lift-second.mjs):
// it lifts nothing. The ruling stays filed as the manager said it, the
// piece stays refused, and one row tells the Account Manager why and what
// the way out is. Nothing is bought.
import { fileHeld, fileHeldIn } from './held-file.mjs';

export const WAY_OUT = 'hand over a changed piece, or a person releases it '
  + 'for a new one';

export const whyRefused = (id) => `${id} is held: a ruling of "stands" `
  + 'lifts nothing here, because no two marks say the fault is taste; the '
  + `piece stays refused. Way out: ${WAY_OUT}`;

/** True where a confirmed ruling would lift a refusal here: it does not.
 * The row goes to the order `file`, or to the job folder `dir` of job
 * `job`; a caller with neither files its own. `said`: the ruling lifts
 * (where "does not stand" is the lifting word, say so). */
export function keptRefused(talk, { file, dir, job } = {},
  said = talk?.stands === true) {
  // the one shared question (lift-ask.mjs) found two marks on the talk
  if (!said || talk.state !== 'confirmed' || talk.lifted === true) {
    return false;
  }
  // one hard fault holds them all: the manager is told so
  const kept = talk.notLifted
    ? `. Every fault stays, any of taste too: ${talk.notLifted}` : '';
  const row = { order: job, matter: talk.id, seat: talk.to,
    why: `${whyRefused(talk.id)}${kept}` };
  if (file) fileHeld(file, row);
  else if (dir && job) fileHeldIn(dir, row);
  return true;
}
