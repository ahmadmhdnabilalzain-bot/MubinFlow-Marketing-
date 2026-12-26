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

// a reply holding JSON that cannot be read as one object is nobody's words
const JSONISH = /\{\s*(["'{}]|\w+\s*:)|\[\s*[\]["'{]/;

/** The words of `{ settled, words: reply }`, or undefined where none. */
export function spokenOf({ settled, words: reply }) {
  const got = objectOf(String(reply ?? ''));
  // no JSON at all: the reader handed over the words themselves
  if (!got.value) {
    return JSONISH.test(String(reply ?? '')) ? undefined : saidWords(reply);
  }
  const own = saidWords(got.value.words);
  if (own !== undefined || settled) return own;
  return leaves(got.value).join('; ') || undefined;
}

/** The talk with `who`'s silence filed: its row and the clock follow. */
export const unsaid = (t, who, at) => ({ ...t, turns: [...t.turns, {
  by: who, kind: 'event', text: `${who} gave no confirmation.`, at,
  refusal: true, silent: true }] });
