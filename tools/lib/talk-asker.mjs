// The one who asked and says nothing about new work on a ruling (LEDGER
// 5dp): a silent seat like any other. The work is kept on the talk, the
// clock asks about that work with no new make, and after three silent
// wakes the manager has it. A no is never a silence.
import { sinceRelease } from './talk-manager.mjs';

const WAKES = 3;

/** The turn that keeps what was made and not yet checked, if any. */
function kept(t) {
  if (t.stands !== false || t.state !== 'confirmed' || t.acted) return {};
  const now = sinceRelease(t);
  const at = now.findLastIndex((x) => x.made);
  const after = at < 0 ? [] : now.slice(at + 1);
  const over = after.some((x) => x.kind === 'ruling' || (x.by === t.asker
    && (x.kind === 'confirm' || x.kind === 'again')));
  return at < 0 || over ? {} : { turn: now[at], after };
}

export const owedCheck = (t) => kept(t).turn;

/** True where the talk rests on the asker's silence, not yet woken. */
export const askerOwes = (t) => {
  const { turn, after } = kept(t);
  return !!turn && !after.some((x) => x.reasked);
};

/** True where this wake is one more than the asker gets. */
export function askerSpent(t) {
  const now = sinceRelease(t);
  const ruled = now.map((x) => x.kind).lastIndexOf('ruling');
  const on = now.slice(ruled + 1);
  const from = on.findIndex((x) => x.made);
  return on.slice(from).filter((x) => x.reasked).length > WAKES;
}

/** The silent turn a check of `now` added since `had` turns, stamped with
 * the talk's own time and the work it was asked about. */
export function muteKept(now, had, made, at) {
  const turn = now.turns.slice(had)
    .findLast((x) => x.by === now.asker && x.silent);
  if (turn) Object.assign(turn, { at, made });
  return !!turn;
}
