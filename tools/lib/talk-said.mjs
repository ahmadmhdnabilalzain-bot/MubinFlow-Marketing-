// An opener's "settled" on an answer. One that cannot be read whole is
// unusable: the talk is held on its one row and the next asking says why.
// It is never taken as a yes or as a no.
import { AGAIN, settledOf } from './strict-answer.mjs';
import { askOrSilent } from './talk-ask.mjs';

/** `ask(why)` puts the question, once; `why` is added where the last
 * answer could not be read. Answers { settled, words }, or LATER. */
export function saidSettled(t, who, ask, save) {
  const why = t.turns.findLast((x) => x.by === who)?.unreadable
    ? `\n\n${AGAIN}` : '';
  return askOrSilent(t, who, () => ask(why),
    (reply) => settledOf(reply) ?? undefined, save);
}
