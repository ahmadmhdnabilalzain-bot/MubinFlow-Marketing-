// The one who asked and says nothing about new work on a ruling (LEDGER
// 5dp): a silent seat like any other. The work is kept on the talk, the
// clock asks about that work with no new make, and after four silences
// the manager reads it in the asker's place: its yes or no is the asker's.
// A no is never a silence.
import { AsyncLocalStorage } from 'node:async_hooks';
import { sinceRelease } from './talk-manager.mjs';

const standIn = new AsyncLocalStorage();

/** `run()`, the asker's check in it answered by `verdict` ({ yes, words,
 * by }) the reader has already given. */
export const inPlaceOfAsker = (verdict, run) => standIn.run(verdict, run);

/** That verdict, in the check now running, or undefined. */
export const verdictInPlace = () => standIn.getStore();

/** The turn that keeps what was made and not yet read, if any. Only the
 * asker's own no on the work ends that; having a later ruling does not. */
function kept(t) {
  if (t.stands !== false || t.state !== 'confirmed' || t.acted) return {};
  const now = sinceRelease(t);
  const at = now.findLastIndex((x) => x.made);
  const after = at < 0 ? [] : now.slice(at + 1);
  // a no given in the asker's place ends it as the asker's own does
  const over = after.some((x) => (x.by === t.asker || x.takes)
    && x.kind === 'again' && x.refusal && !x.silent);
  return at < 0 || over ? {} : { turn: now[at], after };
}

export const owedCheck = (t) => kept(t).turn;

/** True where the talk rests on the asker's silence, not yet woken. */
export const askerOwes = (t) => {
  const { turn, after } = kept(t);
  // work filed and not yet put to the asker rests on nobody's silence
  return !!turn && !turn.unread && !after.some((x) => x.reasked);
};

/** True where the manager reads the kept work in the asker's place: the
 * engine's rule (e) says who reads (`r` is the engine, handed in, as plain
 * node loads this file with no loader). */
export const askerSpent = (r, t) => !!kept(t).turn
  && r.marketingTalkReader(t) !== t.asker;

const filing = new AsyncLocalStorage();

/** `run`, where new work of it is kept on the talk by `file`, as of `at`. */
export const keepingMade = (file, at, run) => filing.run({ file, at }, run);

/** `made` filed on `t` before the one who asked is called: a run that dies
 * there makes nothing again, and the next one reads this work. Gives what
 * to call once the asker was heard, answer or silence: the note is done. */
export async function madeBeforeRead(t, made) {
  const to = filing.getStore();
  if (!to) return () => {};
  const turn = { by: t.to, kind: 'event', at: to.at, made, unread: true,
    text: 'The new work is kept until it is read.' };
  t.turns.push(turn);
  await to.file(t);
  // the turn stays, as calls count turns: only what it holds goes
  return () => {
    delete turn.made;
    delete turn.unread;
  };
}

/** The silent turn a check of `now` added since `had` turns, stamped with
 * the talk's own time and the work it was asked about. */
export function muteKept(now, had, made, at) {
  const turn = now.turns.slice(had)
    .findLast((x) => x.by === now.asker && x.silent);
  if (turn) Object.assign(turn, { at, made });
  return !!turn;
}
