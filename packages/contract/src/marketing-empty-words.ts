// Words that ask for nothing: the vague wishes a client is asked to
// clear up (LEDGER 4eb), and what code alone refuses in a ruling or a
// change: no words, or the question said back.

/** Wishes that name nothing to do. */
export const MARKETING_VAGUE = [
  "make it better", "more pop", "not feeling it", "something else",
  "i don't like", "i do not like", "improve it", "fresh", "wow",
  "make it nicer", "redo", "start again", "from scratch",
];

// layout that shows as nothing is dropped, never read as a gap
// but for the format signs that are drawn (Arabic, Syriac, Kaithi)
const DRAWN = "\\u0600-\\u0605\\u06DD\\u070F\\u0890\\u0891\\u08E2"
  + "\\u{110BD}\\u{110CD}";
const INVISIBLE = new RegExp(`(?![${DRAWN}])\\p{Cf}`, "gu");

const bare = (s: string) => s.toLowerCase().replace(INVISIBLE, "")
  .replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** Whether there are no words at all: empty or punctuation. What words
 * mean is judged by the one who must act on them, never by a list. */
export function marketingEmptyWords(value: string): boolean {
  return bare(value) === "";
}

/** Whether the two say the same words, marks and case aside. */
export const marketingSameWords = (a: string, b: string): boolean =>
  bare(a) === bare(b);

/** Words a seat said: not marks alone, a bare object or a lone JSON
 * value. The one check of whether an answer is an answer. */
export const marketingSpoken = (value: string): boolean =>
  !marketingEmptyWords(value)
  && !/^\s*(\{[\s\S]*\}|true|false|null)\s*$/i.test(value);
