// A turn that owes a client more than one answer: a reply already passed
// and not sent goes out first, as it is; where none has passed, the ask
// carries every unanswered message (chat-answered.mjs checks each).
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
