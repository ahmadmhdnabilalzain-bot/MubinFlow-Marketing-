// The free check of a revision round (LEDGER 4eb): whether the feedback
// is specific and within the brief.

/** One point of revision feedback. */
export type MarketingRevisionPoint = {
  target: string; change: string; kind?: string | undefined;
};

const VAGUE = [
  "make it better", "more pop", "not feeling it", "something else",
  "i don't like", "i do not like", "improve it", "fresh", "wow",
  "make it nicer", "redo", "start again", "from scratch",
];
const NEW_DIRECTION = ["new direction", "different concept",
  "change the brief", "new idea", "another style", "full rework",
  "rebrand", "start over", "from scratch"];

const WORD_CHAR = "[\\p{L}\\p{N}]";
/** A vague phrase counts as whole words only: "freshly" is not "fresh". */
const says = (text: string, phrase: string) => new RegExp(
  `(?<!${WORD_CHAR})${phrase}(?!${WORD_CHAR})`, "u").test(text);

/** Whether feedback may start a revision round: every point names
 * a delivered item and says what to change in words that can be done;
 * nothing is a new direction. Vague points are listed to be asked
 * again; new directions are listed for a new order. */
export function marketingRevisionCheck(input: {
  points: readonly MarketingRevisionPoint[];
  delivered: readonly string[]; roundsLeft: number;
}): { verdict: "start" | "clarify" | "request-routing" | "no-round";
  vague: string[]; outside: string[] } {
  if (input.roundsLeft < 1) {
    return { verdict: "no-round", vague: [], outside: [] };
  }
  const vague: string[] = [];
  const outside: string[] = [];
  for (const p of input.points) {
    const t = p.change.toLowerCase();
    const words = t.split(/\s+/).filter(Boolean).length;
    if (NEW_DIRECTION.some((v) => t.includes(v))
      || p.kind === "new-direction") {
      outside.push(p.target);
    } else if (!input.delivered.includes(p.target) || words < 4
      || VAGUE.some((v) => says(t, v))) {
      vague.push(p.target || "(no item named)");
    }
  }
  if (input.points.length === 0) {
    return { verdict: "clarify", vague: ["(no points)"], outside };
  }
  if (outside.length > 0) return { verdict: "request-routing", vague, outside };
  return { verdict: vague.length > 0 ? "clarify" : "start", vague, outside };
}
