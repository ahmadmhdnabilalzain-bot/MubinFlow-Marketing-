// The creative director's verdict of one piece (LEDGER 4oh): a critique
// for each aspect naming the visual and copy elements seen, the score
// math with each deduction, and three creative-director notes. Counts,
// math and the pass are computed by code from the piece's own words and
// the scores; a stored verdict whose figures do not follow from them is
// refused, never trusted (LEDGER 4lc).
import { z } from "zod";
import { text } from "./primitives";
import {
  MARKETING_CD_ASPECTS, MARKETING_CD_FROM, MARKETING_CD_KINDS,
  marketingCdAspectsOf, marketingCdCount, marketingCdMath,
  marketingCdSigned,
  marketingCdScored, type MarketingCdAspect, type MarketingCdFaults,
} from "./marketing-cd";

const Score = z.number().min(0).max(10);
const Aspect = z.enum(MARKETING_CD_ASPECTS);
const Taken = z.strictObject({ id: z.enum(["template", "buzzword",
  "focal", "passive"]), points: z.number(), why: text(1, 300) });

/** The piece as the rubric read it: its words and the brief's. `results`
 * are the brief's real, sourced results; none means proof is not
 * applicable. `focal` is from the capture's layout data, null where
 * there is none. */
const Piece = z.strictObject({ headline: text(1, 300),
  ctas: z.array(text(1, 80)).max(20), copy: z.array(text(1, 1200)).max(60),
  facts: z.array(text(1, 1200)).max(60),
  results: z.array(text(1, 600)).max(30),
  focal: z.strictObject({ count: z.number().int().min(0),
    headline: z.number().int().min(0), pictures: z.number().int().min(0),
    action: z.number().int().min(0) }).nullable(),
  /** The owner-approved headlines of the order: those may be long. */
  signedHeadlines: z.array(text(1, 300)).max(2).optional() });
type PieceT = z.infer<typeof Piece>;

/** One verdict of the rubric, over `runs` calls of the judge (the score
 * of each aspect is the median). */
export const MarketingCdVerdict = z.strictObject({
  kind: z.enum(Object.keys(MARKETING_CD_KINDS) as [string, ...string[]]),
  lang: z.enum(["en", "ar"]), judge: text(1, 80),
  runs: z.number().int().min(1), costUsd: z.number().min(0), piece: Piece,
  critique: z.array(z.strictObject({ aspect: Aspect,
    score: Score.nullable(), visual: text(1, 500), copy: text(1, 500),
    critique: text(1, 800) })).max(6),
  template: z.strictObject({ yes: z.boolean(), reason: text(1, 300) }),
  counts: z.strictObject({ headlineWords: z.number().int().min(0),
    buzzwords: z.array(z.string()), passive: z.array(z.string()),
    focal: z.number().int().min(0).nullable(),
    invented: z.array(z.string()) }),
  math: z.strictObject({ rows: z.array(z.strictObject({ aspect: Aspect,
    score: Score, weight: z.number(), points: z.number() })),
  base: z.number(), deductions: z.array(Taken),
  hardFails: z.array(z.string()), total: z.number(), pass: z.boolean() }),
  notes: z.strictObject({ concept: text(1, 600), copy: text(1, 600),
    art: text(1, 600) }),
  pass: z.boolean() }).superRefine((v, ctx) => {
  for (const message of marketingCdFigureProblems(v)) {
    ctx.addIssue({ code: "custom", path: [], message });
  }
});
export type MarketingCdVerdict = z.infer<typeof MarketingCdVerdict>;

/** The faults as the counter reads them from a stored piece. */
export const marketingCdFaultsOf = (p: PieceT, template: boolean):
  MarketingCdFaults => ({ template, headline: p.headline, ctas: p.ctas,
  copy: p.copy, brief: [...p.facts, ...p.results],
  focal: p.focal?.count ?? null, hasResult: p.results.length > 0,
  ...(p.signedHeadlines ? { signed: p.signedHeadlines } : {}) });

const same = (a: unknown, b: unknown) =>
  JSON.stringify(a) === JSON.stringify(b);

/** Why a verdict's figures do not follow from its piece and scores. */
export function marketingCdFigureProblems(v: Pick<MarketingCdVerdict,
  "kind" | "piece" | "critique" | "template" | "counts" | "math"
  | "pass">): string[] {
  const out: string[] = [];
  const faults = marketingCdFaultsOf(v.piece, v.template.yes);
  const carried = marketingCdAspectsOf(v.kind);
  const got = v.critique.map((c) => c.aspect);
  if (new Set(got).size !== got.length || got.length !== carried.length
    || carried.some((a) => !got.includes(a))) {
    out.push(`the critique covers the aspects of a ${v.kind}, each once`);
    return out;
  }
  const used = marketingCdScored(v.kind, faults.hasResult);
  const scores: Partial<Record<MarketingCdAspect, number | null>> = {};
  for (const c of v.critique) {
    if (used.includes(c.aspect) && c.score === null) {
      out.push(`${c.aspect} applies and has no score (not zero, not null)`);
    }
    if (!used.includes(c.aspect) && c.score !== null) {
      out.push(`${c.aspect} is not applicable and must have no score`);
    }
    scores[c.aspect] = c.score;
  }
  if (out.length > 0) return out;
  const counts = marketingCdCount(faults);
  if (!same(counts, v.counts)) out.push("the counts are not what the "
    + "piece's words and layout give");
  const math = marketingCdMath(v.kind, faults.hasResult, scores, counts,
    v.template.yes, marketingCdSigned(v.piece.headline, faults.signed));
  if (!same(math, v.math)) out.push("the score math does not follow from "
    + "the scores and the counts");
  if (v.pass !== math.pass) out.push("pass does not follow from the "
    + "total and the hard fails");
  return out;
}

/** Whether the rubric is asked of a verdict made at `at` of this kind. */
export const marketingCdRequired = (kind: string, at: string): boolean =>
  marketingCdAspectsOf(kind).length > 0 && at >= MARKETING_CD_FROM;

/** Why a verdict does not carry the rubric it needs, or passes beside
 * a rubric that fails; [] when it is in order. `cd` is its rubric. */
export function marketingCdGateProblems(v: { kind: string; at: string;
  cd?: { pass: boolean } | undefined }): string[] {
  if (v.cd === undefined) {
    return marketingCdRequired(v.kind, v.at) ? ["the creative-director "
      + "rubric (LEDGER 4oh) was not applied"] : [];
  }
  return v.cd.pass ? [] : ["the creative-director rubric is below "
    + "80 or has a hard fail"];
}
