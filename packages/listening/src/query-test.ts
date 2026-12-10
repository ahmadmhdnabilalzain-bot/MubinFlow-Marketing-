// Query tester: precision on a labelled sample of exactly 100 hits,
// with the Wilson interval. Pass at 0.80 or better (query-testing.md
// step 1, a judgement line). Near the line the interval is stated.
import { z } from "zod";
import { type Base, BaseSchema, PASS_LINES, figure, type Figure }
  from "./base";
import { type Interval, round, wilson } from "./stats";

export const SAMPLE_SIZE = 100;

export const QueryHitSchema = z.object({
  id: z.string().min(1),
  /** The reader's call: is the hit about the client. */
  relevant: z.boolean(),
  /** Where the hit came from: the newest hits or a random draw. */
  draw: z.enum(["newest", "random"]),
  lang: z.string().min(1).optional(),
});
export type QueryHit = z.infer<typeof QueryHitSchema>;

export type QueryTest = {
  verdict: "pass" | "retest" | "refused";
  precision: Figure | null;
  interval: Interval | null;
  relevant: number;
  /** True when the pass line sits inside the interval. */
  nearLine: boolean;
  byLanguage: Record<string, number>;
  reasons: string[];
};

const refuse = (why: string): QueryTest => ({ verdict: "refused",
  precision: null, interval: null, relevant: 0, nearLine: false,
  byLanguage: {}, reasons: [why] });

/** Tests one frozen query on a hand-labelled sample of 100 hits. */
export function testQuery(hits: readonly QueryHit[], base: Base):
  QueryTest {
  const b = BaseSchema.safeParse(base);
  if (!b.success) return refuse("base is incomplete: name the query "
    + "version, the period and the source");
  const parsed = z.array(QueryHitSchema).safeParse(hits);
  if (!parsed.success) return refuse("a hit is missing its id, "
    + "its label or its draw");
  const list = parsed.data;
  if (list.length !== SAMPLE_SIZE) {
    return refuse(`precision needs exactly ${SAMPLE_SIZE} labelled hits; `
      + `got ${list.length}`);
  }
  if (new Set(list.map((h) => h.id)).size !== list.length) {
    return refuse("a hit appears twice in the sample");
  }
  const reasons: string[] = [];
  const draws = new Set(list.map((h) => h.draw));
  if (draws.size < 2) {
    reasons.push("sample is one draw only; mix newest and random hits");
  }
  const relevant = list.filter((h) => h.relevant).length;
  const interval = wilson(relevant, SAMPLE_SIZE);
  const p = relevant / SAMPLE_SIZE;
  const line = PASS_LINES.queryPrecision;
  const nearLine = interval.low < line && line <= interval.high;
  const byLanguage: Record<string, number> = {};
  for (const h of list) {
    const k = h.lang ?? "unlabelled";
    byLanguage[k] = (byLanguage[k] ?? 0) + 1;
  }
  const pass = p >= line && draws.size >= 2;
  if (p < line) {
    reasons.push("precision under 0.80: find the top three noise "
      + "patterns, add them to the noise block, repeat once");
  }
  if (nearLine) reasons.push("result sits near the line; state the "
    + `interval ${round(interval.low)} to ${round(interval.high)}`);
  return { verdict: pass ? "pass" : "retest",
    precision: figure(round(p), { ...b.data, n: SAMPLE_SIZE }),
    interval: { low: round(interval.low), high: round(interval.high) },
    relevant, nearLine, byLanguage, reasons };
}
