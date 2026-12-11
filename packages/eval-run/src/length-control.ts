// Length and style control for judged verdicts: each answer's length
// and markdown density sit beside the verdict, and a win taken by the
// clearly longer answer is flagged as possibly won on length alone.
export type Shape = { words: number; marks: number; density: number };

/** Words, markdown marks, and marks per hundred words. */
export function shapeOf(text: string): Shape {
  const words = text.split(/\s+/).filter(Boolean).length;
  const marks = (text.match(/^\s{0,3}#{1,6}\s/gm) ?? []).length
    + (text.match(/^\s*(?:[-*+]|\d+[.)])\s/gm) ?? []).length
    + (text.match(/\*\*[^*\n]+\*\*|__[^_\n]+__/g) ?? []).length
    + (text.match(/`[^`\n]+`/g) ?? []).length
    + (text.match(/^\s*\|.*\|\s*$/gm) ?? []).length;
  return { words, marks,
    density: words === 0 ? 0 : Math.round(marks * 1000 / words) / 10 };
}

export type LengthNote = { a: Shape; b: Shape; ratio: number;
  longer: "A" | "B" | "same"; flagged: boolean };

/** Reports both shapes. `flagged` is true when `winner` is the
 * longer answer by at least `ratio` times (default 1.3), the case a
 * length preference alone could explain. A tie is never flagged. */
export function lengthNote(a: string, b: string,
  winner: "A" | "B" | "tie", ratio = 1.3): LengthNote {
  return lengthNoteOf(shapeOf(a), shapeOf(b), winner, ratio);
}

/** The same note from shapes already measured and kept. */
export function lengthNoteOf(sa: Shape, sb: Shape,
  winner: "A" | "B" | "tie", ratio = 1.3): LengthNote {
  const lo = Math.max(1, Math.min(sa.words, sb.words));
  const r = Math.round(Math.max(sa.words, sb.words) * 100 / lo) / 100;
  const longer = sa.words === sb.words ? "same"
    : sa.words > sb.words ? "A" : "B";
  return { a: sa, b: sb, ratio: r, longer,
    flagged: winner !== "tie" && winner === longer && r >= ratio };
}

/** One line for a report, beside the verdict. */
export function lengthLine(n: LengthNote): string {
  const f = (s: Shape) => `${s.words} words, ${s.density} marks per `
    + "100 words";
  return `A: ${f(n.a)}; B: ${f(n.b)}.`
    + (n.flagged ? " Flag: the win went to the longer answer "
      + `(${n.ratio} times), so length may explain it.` : "");
}
