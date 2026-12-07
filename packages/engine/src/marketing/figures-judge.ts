// The 72-hour judgement of a post: the engine's, never an agent's
// arithmetic. The post's figure against the median of the client's own
// last posts of the same kind and platform (five at least), and against
// the expectation its plan stated.
import type {
  MarketingFigureValue, MarketingJudgement, MarketingPostFigure,
} from "@payroll/contract";
import { MARKETING_MIN_SET, marketingSummary } from "./measures";

/** A post one judgement rests on: its id and its 72-hour figures. */
export type JudgedPost = {
  id: string; figures: Partial<Record<MarketingPostFigure,
    MarketingFigureValue>>;
};

/** What the plan expected of one post, with its basis. */
export type PostExpectation = { low: number; high: number; basis: string };

/** The margin round the median that counts as "as expected": 25%. */
export const MARKETING_JUDGE_MARGIN = 0.25;

/** The figures tried in turn: the first the post gave is the measure. */
export const MARKETING_JUDGE_MEASURES: readonly MarketingPostFigure[] =
  ["reach", "views", "interactions"];

/** What the engine says of one post. */
export type PostJudgement = {
  verdict: MarketingJudgement; measure: MarketingPostFigure;
  actual: number | null; median: number | null; peers: string[];
  expected?: PostExpectation; reason: string;
};

const given = (v: MarketingFigureValue | undefined) =>
  typeof v === "number" ? v : null;

/** Judges a post. `peers` are the client's last posts of its kind and
 * platform, read at 72 hours, not including the post. */
export function marketingJudgePost(post: JudgedPost,
  peers: readonly JudgedPost[], expected?: PostExpectation): PostJudgement {
  const measure = MARKETING_JUDGE_MEASURES.find((m) =>
    given(post.figures[m]) !== null) ?? "reach";
  const actual = given(post.figures[measure]);
  const usable = peers.filter((p) => given(p.figures[measure]) !== null);
  const s = marketingSummary(usable.map((p) => given(p.figures[measure])));
  const base = { measure, actual, median: s.median,
    peers: usable.map((p) => p.id).slice(0, 50),
    ...(expected ? { expected } : {}) };
  if (actual === null) {
    return { ...base, verdict: "too-few-to-judge", reason:
      `the platform gave no ${measure} for this post at 72 hours` };
  }
  if (usable.length < MARKETING_MIN_SET || s.median === null) {
    return { ...base, verdict: "too-few-to-judge", reason:
      `${usable.length} earlier posts of this kind with ${measure}; `
      + `${MARKETING_MIN_SET} are needed` };
  }
  const m = against(actual, s.median);
  const e = expected ? byExpectation(actual, expected) : undefined;
  const verdict: MarketingJudgement = m === "behind" || e === "behind"
    ? "behind" : m === "ahead" && (e === undefined || e === "ahead")
      ? "ahead" : "as-expected";
  const said = `${measure} ${actual} against a median of ${s.median} `
    + `over ${usable.length} posts`;
  return { ...base, verdict, reason: e === undefined ? said
    : `${said}, and the plan expected ${expected!.low} to `
    + `${expected!.high}` };
}

function against(actual: number, median: number): MarketingJudgement {
  if (actual < median * (1 - MARKETING_JUDGE_MARGIN)) return "behind";
  return actual > median * (1 + MARKETING_JUDGE_MARGIN)
    ? "ahead" : "as-expected";
}

function byExpectation(actual: number, e: PostExpectation):
  MarketingJudgement {
  return actual < e.low ? "behind" : actual >= e.high ? "ahead"
    : "as-expected";
}
