// An opener's "settled" on an answer. One that cannot be read whole is
// unusable: asked again saying why, then the talk is held on its one row.
// It is never taken as a yes or as a no.
import { AGAIN, settledOf } from './strict-answer.mjs';
import { askOrSilent } from './talk-ask.mjs';

/** `ask(why)` puts the question, `why` added to it on a later asking;
 * answers { settled, words }, or LATER where none could be read. */
export function saidSettled(t, who, ask, save) {
  let n = 0;
  return askOrSilent(t, who, () => {
    n += 1;
    return ask(n > 1 ? `\n\n${AGAIN}` : '');
  }, (reply) => settledOf(reply) ?? undefined, save);
}
