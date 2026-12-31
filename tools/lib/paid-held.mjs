// Two marks the paid door reads (paid-answers.mjs), in a module with no
// imports of ours so that any talk module can set them.
import { AsyncLocalStorage } from 'node:async_hooks';

const talk = new AsyncLocalStorage();
const asked = new AsyncLocalStorage();
const scope = new AsyncLocalStorage();
const process0 = { held: false };

/** `fn` asks a talk's own question. With the talk `t` given, what the seat
 * said is kept by the talk's id and turn, so the same turn after a death is
 * given back and a new turn is asked; with none, nothing is kept. A call
 * that declares work is no question and is kept like any other. The talk
 * road declares it; no word of a task or a step name says so. */
export const asTalk = (fn, t) => asked.run(t, () => talk.run(
  t?.id ? `${t.id}@${t.turns?.length ?? 0}` : '', fn));
/** What `seat` was last refused on the talk it is asked in, for its next
 * prompt: why, and the reply itself. */
export function carried(seat) {
  const x = (asked.getStore()?.turns ?? []).findLast((y) => y.by === seat
    && (y.reply !== undefined || y.kind !== 'event'));
  return x?.reply === undefined ? []
    : [x.text, `Your reply was: "${x.reply}"`];
}
export const inTalk = () => talk.getStore() !== undefined;
/** The talk and turn a question is asked in, or null. */
export const talkTurn = () => talk.getStore() || null;

/** Which answers to a talk's question may be kept: set by talks.mjs, whose
 * rule it is; until then none. */
let keepable = () => false;
export const setKeepable = (rule) => { keepable = rule; };
export const mayKeep = (asked, answer) => keepable(asked, answer);

/** One command's own flag: did it file a held row? A held command keeps
 * what it was sold, since the clock runs it again. */
export const heldScope = (fn) => scope.run({ held: false }, fn);
export const noteHeld = () => { (scope.getStore() ?? process0).held = true; };
export const sawHeld = () => (scope.getStore() ?? process0).held;
