// Rule (e): the manager reads the made work in the silent asker's place.
// Its yes or no stands as the asker's, filed in its own name; a silence
// is no answer.
import { askUntil, now } from './talk-ask.mjs';

const ASK = 'The one who asked has not read this work. Read it in their '
  + 'place: does it do what was asked? Reply with JSON only: '
  + '{"stands": true|false, "words": "<your reason>"}';

/** True, false, or null (LATER) where the manager is not to be asked now.
 * `ask(shown)` asks the manager of `t`, shown as its ruling seat takes
 * a talk; `read` takes its reply as `{ stands, words }`, and `silent` is
 * filed where it gave none. */
export async function managerRead(t, ask, work, { read, save, silent }) {
  // loaded at the call: both load the talks, which load this file
  const { dataOf } = await import('./talk-say.mjs');
  const { withPoints } = await import('./talk-door.mjs');
  const v = await askUntil(t, t.ruler,
    () => ask({ ...t, answer: `${t.answer}\n\n${ASK}\n${dataOf(work)}` }),
    (reply) => read(reply) ?? undefined, save, true);
  if (v === null) return null;
  t.turns.push({ by: t.ruler, takes: true, at: now(),
    kind: v ? (v.stands ? 'confirm' : 'again') : 'event',
    text: v?.words ?? silent,
    ...(v?.stands ? {}
      : { refusal: true, ...(v ? {} : { silent: true }) }) });
  withPoints(t);
  return v?.stands === true;
}
