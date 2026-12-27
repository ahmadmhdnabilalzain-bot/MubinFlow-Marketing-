// What a seat said, out of its reply (LEDGER 5dp: marks, a bare object or
// a lone true or false are no words; code never fills them in). A reply
// that is one object gives its `words` field alone. A refusal needs none:
// the points it found are its words.
import { objectOf, saidWords } from './strict-answer.mjs';

/** Added where a clean reply is asked once more. */
export const WORDS_AGAIN = 'Your reply held no words of yours. Answer as '
  + 'before and add "words": what you say, in your own words.';

const leaves = (v) => (typeof v === 'string' ? [saidWords(v)].filter(Boolean)
  : v && typeof v === 'object' ? Object.values(v).flatMap(leaves) : []);

/** The words of `{ settled, words, json }`, or undefined where none.
 * `json`: `words` is the whole reply of a seat asked for one JSON object,
 * so only its `words` field counts. Else it is the words themselves, and
 * any brackets in them are text. */
export function spokenOf({ settled, words: reply, json }) {
  if (!json) return saidWords(reply);
  const got = objectOf(String(reply ?? ''));
  if (!got.value) return undefined;
  const own = saidWords(got.value.words);
  if (own !== undefined || settled) return own;
  return leaves(got.value).join('; ') || undefined;
}

/** The talk with `who`'s silence filed: its row and the clock follow. */
export const unsaid = (t, who, at) => ({ ...t, turns: [...t.turns, {
  by: who, kind: 'event', text: `${who} gave no confirmation.`, at,
  refusal: true, silent: true }] });
