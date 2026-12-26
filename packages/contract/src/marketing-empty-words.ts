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
const INVISIBLE = /\p{Default_Ignorable_Code_Point}/gu;
/** A code fence round an answer. */
const FENCE = /```[a-z]*/gi;
/** A value of the answer's form standing where words should. */
const VALUE = /^[^\p{L}\p{N}{]*(true|false|null)[^\p{L}\p{N}}]*$/iu;

const bare = (s: string) => s.toLowerCase().replace(INVISIBLE, "")
  .replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** Whether there are no words at all: empty, punctuation, marks that
 * show as nothing, a bare object or a lone true, false or null. The one
 * check of the app. What words mean is judged by the one who must act on
 * them, never by a list. */
export function marketingEmptyWords(value: string): boolean {
  const w = value.replace(INVISIBLE, "").replace(FENCE, "").trim();
  return bare(w) === "" || /^\{[\s\S]*\}$/.test(w) || VALUE.test(w);
}

/** Whether the two say the same words, marks and case aside. */
export const marketingSameWords = (a: string, b: string): boolean =>
  bare(a) === bare(b);
