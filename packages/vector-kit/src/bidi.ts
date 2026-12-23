// The order one line of mixed text is drawn in. An outline is shaped run
// by run, so numbers and Latin words read left to right inside Arabic.

export type DirRun = { text: string; rtl: boolean };

const DIGIT = "0-9\\u0660-\\u0669\\u06f0-\\u06f9";
const LATIN = "A-Za-z\\u00c0-\\u024f";
const WORD = `[${DIGIT}${LATIN}]+`;
// A space or a separator keeps two numbers or words in one run.
const JOIN = "(?: |[.,:/\\-\\u066b\\u066c@_&'])";
const LTR = new RegExp(
  `(\\+?${WORD}(?:${JOIN}${WORD})*(?:(?<=[0-9])%)?)`, "u");
const STRONG = /[A-Za-z\u00c0-\u024f\u0621-\u065f\u066e-\u06d3]/u;
const RTL_LETTER = /[\u0621-\u065f\u066e-\u06d3\u0750-\u077f]/u;

/** Runs from left to right as they are drawn. The first letter sets the
 *  direction of the line; text with no Arabic letter is one LTR run. */
export function visualRuns(text: string): DirRun[] {
  if (!RTL_LETTER.test(text)) return [{ text, rtl: false }];
  const base = RTL_LETTER.test(STRONG.exec(text)?.[0] ?? "");
  const runs = text.split(LTR)
    .map((t, i) => ({ text: t, rtl: i % 2 === 0 }))
    .filter((r) => r.text !== "");
  return base ? runs.reverse() : runs;
}
