// The one who asked and says nothing about new work on a ruling (LEDGER
// 5dp): a silent seat like any other. The work is kept on the talk, the
// clock asks about that work with no new make, and after four silences
// the manager has it. A no is never a silence.
import { sinceRelease } from './talk-manager.mjs';

/** The engine's MARKETING_RULER_SILENCES, written here because plain node
 * loads this file with no loader; a test holds the two equal. */
export const SILENCES = 4;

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

/** True where the asker stayed silent all its times since its last
 * answer. The manager is asked once; after that the work waits for the
 * asker, at the clock's times, without end: a silence is never a try, and
 * a check that failed or was not due is no silence. */
export function askerSpent(t) {
  if (!kept(t).turn) return false;
  const now = sinceRelease(t);
  // the asker's place may be taken by another, who then answers for it
  const its = (x) => x.by === t.asker || x.takes;
  const answered = now.findLastIndex((x) => its(x) && !x.silent
    && (x.kind === 'confirm' || (x.kind === 'again' && x.refusal)));
  const on = now.slice(answered + 1);
  return !on.some((x) => x.kind === 'ruling')
    && on.filter((x) => its(x) && x.silent).length >= SILENCES;
}

/** The silent turn a check of `now` added since `had` turns, stamped with
 * the talk's own time and the work it was asked about. */
export function muteKept(now, had, made, at) {
  const turn = now.turns.slice(had)
    .findLast((x) => x.by === now.asker && x.silent);
  if (turn) Object.assign(turn, { at, made });
  return !!turn;
}
