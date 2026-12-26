// A turn that owes a client more than one answer: a reply already passed
// and not sent goes out first, as it is; where none has passed, the ask
// carries every unanswered message and the reviewer says of each one
// whether it is answered.
import { LoopRefusal } from './gen-loop-config.mjs';
import { unsettled } from './talk-state.mjs';

/** The older message whose reply passed and was never sent, with its
 * book and kept draft; null where there is none. */
export function passedOlder(ids, name, bookOf) {
  for (const id of ids.filter((x) => x !== name)) {
    const book = bookOf(id);
    const kept = book.draft.read();
    const last = book.talks.at(-1);
    if (kept && last && !unsettled(last) && !last.sent) {
      return { id, book, kept };
    }
  }
  return null;
}

/** What the ask carries where several messages wait. */
export const askAll = (ids, texts) => (ids.length > 1 && texts
  ? '\n\n--- owed to the client, not yet answered: answer each ---\n'
    + texts.map((t, i) => `${ids[i]}: ${t}`).join('\n') : '');

const FORM = 'For each client message below, say whether the reply answers '
  + 'it, one by one. Answer one JSON object only: {"answered":{"<id>":true '
  + 'or false}}, every id once.';

/** The ids the reviewer does not say are answered: an id left out or an
 * unreadable answer counts as unanswered. */
async function leftOut(say, ids, texts, reply) {
  const text = await say(FORM, `${ids.map((id, i) => `${id}: ${texts[i]}`)
    .join('\n')}\n\n--- the reply ---\n${reply}`);
  let got;
  try { got = JSON.parse(/\{[\s\S]*\}/.exec(text)[0]).answered; } catch {
    got = undefined;
  }
  return ids.filter((id) => got?.[id] !== true);
}

/** Returns the reply to the maker while the reviewer finds a message left
 * out; a second miss is refused. `say(system, task)` is the reviewer,
 * `mend(list)` the maker, `reply()` the words as they now are. */
export async function everyAnswered({ ids, texts, say, mend, reply }) {
  if (ids.length < 2 || !texts) return [];
  const missing = await leftOut(say, ids, texts, reply());
  if (!missing.length) return [];
  const rows = await mend(missing.map((id) => ({ where: 'reply',
    what: `answer the client message ${id}: ${texts[ids.indexOf(id)]}`,
    rule: 'every message is answered' })));
  if ((await leftOut(say, ids, texts, reply())).length) {
    throw new LoopRefusal('the reply leaves a client message unanswered: '
      + 'nothing is sent');
  }
  return rows;
}
