// What a record still proves about a text that has changed since it was
// judged: a line is covered only when that very line (id, Arabic and
// English, byte for byte) was among the judged ones. Lines taken out
// change nothing; a text with no line left has nothing to pass.
import type { MarketingArabicLine } from "./types";

const key = (l: MarketingArabicLine) =>
  JSON.stringify([l.id, l.ar, l.en ?? null]);

export function judgedProblems(judged: readonly MarketingArabicLine[],
  lines: readonly MarketingArabicLine[]): string[] {
  if (lines.length === 0) return ["no line is left to show"];
  const seen = new Set(judged.map(key));
  return lines.every((l) => seen.has(key(l)))
    ? [] : ["the record is for another text"];
}
