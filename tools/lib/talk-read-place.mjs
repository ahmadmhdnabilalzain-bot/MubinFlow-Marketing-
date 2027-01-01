// Rule (e): what the manager is asked where they read made work in the
// silent asker's place. A plain yes or no on the work, in the ruling's own
// reply form: a take-back's yes would mean another thing.
import { holds } from './talk-content.mjs';

const ASK = 'The one who asked has not read this work. Read it in their '
  + 'place: does it do what was asked? Reply with JSON only: '
  + '{"stands": true|false, "words": "<your reason>"}. ';

/** { shown, ask }: the talk with the question and the made work, and the
 * question alone. */
export async function readAsk(t, made) {
  // loaded at the call: talk-say loads the talks, which load this file
  const { dataOf } = await import('./talk-say.mjs');
  // a yes or a no on work: its words hold what a side's own word holds
  const ask = `${ASK}${holds('approval', 'change')}\n${dataOf(made)}`;
  return { ask, shown: { ...t, answer: `${t.answer}\n\n${ask}` } };
}
