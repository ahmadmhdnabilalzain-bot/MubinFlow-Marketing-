// The one who asked and says nothing about new work on a ruling (LEDGER
// 5dp): a silent seat like any other. The work is kept on the talk, the
// clock asks about that work with no new make, and after three silent
// wakes the manager has it. A no is never a silence.
import { sinceRelease } from './talk-manager.mjs';

const WAKES = 3;

/** The turn that keeps what was made and not yet read, if any. Only the
 * asker's own no on the work ends that; having a later ruling does not. */
function kept(t) {
  if (t.stands !== false || t.state !== 'confirmed' || t.acted) return {};
  const now = sinceRelease(t);
  const at = now.findLastIndex((x) => x.made);
  const after = at < 0 ? [] : now.slice(at + 1);
  const over = after.some((x) => x.by === t.asker && x.kind === 'again'
    && x.refusal);
  return at < 0 || over ? {} : { turn: now[at], after };
}

export const owedCheck = (t) => kept(t).turn;

/** True where the talk rests on the asker's silence, not yet woken. */
export const askerOwes = (t) => {
  const { turn, after } = kept(t);
  return !!turn && !after.some((x) => x.reasked);
};

/** True where this wake is one more than the manager is left out of. The
 * manager is asked once; after that the work waits for the asker, at the
 * clock's times, without end: a silence is never a try. */
export function askerSpent(t) {
  const now = sinceRelease(t);
  const { turn } = kept(t);
  if (!turn) return false;
  const first = now.findIndex((x) => x.made);
  const on = now.slice(first);
  return !on.some((x) => x.kind === 'ruling')
    && on.filter((x) => x.reasked).length > WAKES;
}

/** The silent turn a check of `now` added since `had` turns, stamped with
 * the talk's own time and the work it was asked about. */
export function muteKept(now, had, made, at) {
  const turn = now.turns.slice(had)
    .findLast((x) => x.by === now.asker && x.silent);
  if (turn) Object.assign(turn, { at, made });
  return !!turn;
}
