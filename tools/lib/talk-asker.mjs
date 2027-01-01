// The one who asked and says nothing about new work on a ruling (LEDGER
// 5dp): a silent seat like any other. The work is kept on the talk, the
// clock asks about that work with no new make, and after four silences,
// each with its whole wait, the manager reads it in the asker's place:
// its yes or no is the asker's. A no is never a silence.
import { AsyncLocalStorage } from 'node:async_hooks';
import { sinceRelease } from './talk-manager.mjs';

const SILENCES = 4;
const standIn = new AsyncLocalStorage();

/** `run()`, the asker's check in it answered by `verdict` ({ yes, words })
 * the one above has already given. */
export const inPlaceOfAsker = (verdict, run) => standIn.run(verdict, run);

/** That verdict, in the check now running, or undefined. */
export const verdictInPlace = () => standIn.getStore();

/** A yes or no on the work: the asker's, or one given in its place. */
const answer = (t, x) => (x.by === t.asker || x.takes === true)
  && (x.kind === 'confirm' || x.kind === 'again') && !x.silent;

/** The turn that keeps what was made and not yet read, if any. Only the
 * asker's own no on the work ends that; having a later ruling does not. */
function kept(t) {
  if (t.stands !== false || t.state !== 'confirmed' || t.acted) return {};
  const now = sinceRelease(t);
  const at = now.findLastIndex((x) => x.made);
  const after = at < 0 ? [] : now.slice(at + 1);
  const over = after.some((x) => answer(t, x) && x.kind === 'again'
    && x.refusal);
  return at < 0 || over ? {} : { turn: now[at], after };
}

export const owedCheck = (t) => kept(t).turn;

/** True where the talk rests on the asker's silence, not yet woken. */
export const askerOwes = (t) => {
  const { turn, after } = kept(t);
  return !!turn && !after.some((x) => x.reasked);
};

/** True where the asker has been silent on made work four times since its
 * last answer and the fourth wait is out. A call that failed or was not
 * due files no silence, so it counts for nothing. */
export function askerSpent(t) {
  if (!kept(t).turn) return false;
  const now = sinceRelease(t);
  const on = now.slice(now.findLastIndex((x) => answer(t, x)) + 1);
  // only a check's silence on made work carries it, the asker's or taker's
  const mute = on.filter((x) => x.silent && x.made);
  return mute.length >= SILENCES
    && on.slice(on.indexOf(mute[SILENCES - 1])).some((x) => x.reasked);
}

/** The silent turn a check of `now` added since `had` turns, stamped with
 * the talk's own time and the work it was asked about. */
export function muteKept(now, had, made, at) {
  const turn = now.turns.slice(had)
    .findLast((x) => x.by === now.asker && x.silent);
  if (turn) Object.assign(turn, { at, made });
  return !!turn;
}
