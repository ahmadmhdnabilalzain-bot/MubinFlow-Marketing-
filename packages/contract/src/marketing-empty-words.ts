// Words that ask for nothing: the vague wishes a client is asked to
// clear up (LEDGER 4eb), and what code alone refuses in a ruling or a
// change: no words, or the question said back.

/** Wishes that name nothing to do. */
export const MARKETING_VAGUE = [
  "make it better", "more pop", "not feeling it", "something else",
  "i don't like", "i do not like", "improve it", "fresh", "wow",
  "make it nicer", "redo", "start again", "from scratch",
];

// layout that shows as nothing is dropped, never read as a gap, but for
// the format signs that are drawn (Arabic, Syriac, Kaithi)
const DRAWN = "\\u0600-\\u0605\\u06DD\\u070F\\u0890\\u0891\\u08E2"
  + "\\u{110BD}\\u{110CD}";
const INVISIBLE = new RegExp(
  `(?![${DRAWN}])[\\p{Cf}\\p{Default_Ignorable_Code_Point}]`, "gu");

// signs that are letters by their class and still show blank
const BLANK = /[\p{Default_Ignorable_Code_Point}\u2800]/gu;

const bare = (s: string) => s.toLowerCase().replace(INVISIBLE, "")
  .replace(BLANK, "")
  .replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** Whether the two say the same words, marks and case aside. */
export const marketingSameWords = (a: string, b: string): boolean =>
  bare(a) === bare(b);

// marks an answer may be dressed in: none of them is a word
const MARKUP = /<\/?[a-z!][^>]*>|&#?[a-z0-9]+;|```[a-z]*/gi;
/** A value standing where words should, alone in the answer. */
const VALUE = new RegExp("^[^\\p{L}\\p{N}{]*(true|false|null|none|n\\s*/\\s*a"
  + "|undefined|error)[^\\p{L}\\p{N}}]*$", "iu");

/** Whether a seat said something: not marks or markup alone, not a bare
 * object, not a lone value. The one check of whether an answer is an
 * answer; what the words mean is judged by the one who must act. */
export function marketingSpoken(value: string): boolean {
  const w = value.replace(INVISIBLE, "").replace(MARKUP, " ").trim();
  return bare(w) !== "" && !/^\{[\s\S]*\}$/.test(w) && !VALUE.test(w);
}
