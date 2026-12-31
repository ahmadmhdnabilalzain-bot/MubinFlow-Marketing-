// How many questions a reply puts to the client, by its question marks,
// Latin or Arabic. The client's own words in quotes and the lines of a
// list to confirm are not asking.
const QUOTED = /"[^"]*"|“[^”]*”|«[^»]*»/g;
const LISTED = /^\s*([-*•]|\d+[.)])\s.*$/gm;

export const marketingAskMarks = (say: string): number => say
  .replace(QUOTED, " ").replace(LISTED, " ").match(/[?؟]/g)?.length ?? 0;

const literal = (s: string) => s.trim().split(/\s+/)
  .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\s+");

/** The same count for a reply that asks one line: that line's questions,
 * as its own words put them, are one question however many it holds. */
export function marketingLineMarks(say: string,
  words: readonly string[]): number {
  let rest = say;
  for (const line of words) {
    for (const q of line.match(/[^.?!؟]*[?؟]/g) ?? []) {
      rest = rest.replace(new RegExp(literal(q), "giu"), " ");
    }
  }
  return marketingAskMarks(rest) + (rest === say ? 0 : 1);
}
