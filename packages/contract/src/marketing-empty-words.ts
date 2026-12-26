// Words that ask for nothing: the one list behind the refusal of a vague
// wish (LEDGER 4eb) and of a change that does not say what the piece
// must become.

/** Wishes that name nothing to do. */
export const MARKETING_VAGUE = [
  "make it better", "more pop", "not feeling it", "something else",
  "i don't like", "i do not like", "improve it", "fresh", "wow",
  "make it nicer", "redo", "start again", "from scratch",
];

// stand-ins written where an answer should be
const BLANK = ["as needed", "as required", "as appropriate",
  "as discussed", "none", "n a", "na", "nil", "nothing", "tbd", "tbc",
  "better", "best", "improved", "improvement", "improve", "good",
  "nicer", "fixed", "fix", "ok"];
const FILLER = new Set(["a", "an", "the", "it", "this", "that", "be",
  "to", "make", "made", "more", "much", "please", "is", "should"]);

const norm = (s: string) => ` ${s.toLowerCase()
  .replace(/[^\p{L}\p{N}']+/gu, " ").trim()} `;

/** Whether nothing that can be done or checked is left once the vague
 * wishes, the stand-ins and the filler words are taken out. A wish
 * word inside a real instruction ("a fresh loaf photo") stands. */
export function marketingEmptyWords(value: string): boolean {
  const left = [...MARKETING_VAGUE, ...BLANK]
    .sort((a, b) => b.length - a.length)
    .reduce((held, p) => held.split(norm(p)).join(" "), norm(value));
  return left.split(" ").every((w) => w === "" || FILLER.has(w));
}
