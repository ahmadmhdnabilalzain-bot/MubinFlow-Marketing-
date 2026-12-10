import type { Base } from "../src";
import type { QueryHit, SentimentPost } from "../src";

export const BASE: Base = { n: 0, queryVersion: "q3", from: "2026-11-01",
  to: "2026-11-30", source: "stand-in tool", mix: { ar: 60, en: 40 } };

export function hits(relevant: number): QueryHit[] {
  return Array.from({ length: 100 }, (_, i) => ({ id: `h${i}`,
    relevant: i < relevant, draw: i % 2 ? "newest" as const
      : "random" as const, lang: i % 3 ? "ar" : "en" }));
}

type C = "positive" | "negative" | "neutral";
/** The pack's worked example: rows are reference, columns the tool. */
export const EXAMPLE: [C, C, number][] = [
  ["positive", "positive", 44], ["positive", "negative", 4],
  ["positive", "neutral", 12], ["negative", "positive", 6],
  ["negative", "negative", 36], ["negative", "neutral", 13],
  ["neutral", "positive", 10], ["neutral", "negative", 9],
  ["neutral", "neutral", 66]];

export function posts(cells: [C, C, number][], stratum = "msa"):
  SentimentPost[] {
  const out: SentimentPost[] = [];
  for (const [ref, tool, n] of cells) {
    for (let i = 0; i < n; i++) {
      out.push({ id: `p${out.length}`, labellerA: ref, labellerB: ref,
        reference: ref, tool, stratum });
    }
  }
  return out;
}
