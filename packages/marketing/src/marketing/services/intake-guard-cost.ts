// Intake safeguard, part three: the cost per result a budget implies
// for a stated goal, set against the ranges the ad maths hold. It
// reads no platform and holds no benchmark of its own: a range comes
// from the caller's records (with its source), so without one the
// answer gives the implied figure and says nothing could be judged.
import {
  marketingBreakEven, marketingForecast,
} from "@payroll/engine/marketing";

/** What the client stated, and the evidence to judge it against. */
export type MarketingGoalCheckInput = {
  budget: number; goalResults: number;
  /** A low, middle and high cost per result from the client's records
   * or a cited benchmark. */
  costPerResult?: { low: number; mid: number; high: number };
  /** Price, margin and close rate, for the break-even ceiling. */
  economics?: { price: number; margin: number; closeRate?: number };
};

/** How the goal sits against the budget. */
export type MarketingGoalVerdict = "unreachable" | "stretch"
  | "reachable" | "uneconomic" | "not-judged";

/** The check's answer: figures, words, and a flag. */
export type MarketingGoalCheck = {
  ok: true; impliedCostPerResult: number; verdict: MarketingGoalVerdict;
  flagged: boolean; reasons: string[];
};
/** A refusal with its reason. */
export type MarketingGoalRefusal = { ok: false; message: string };

const FIG = new Intl.NumberFormat("en", { maximumFractionDigits: 2,
  useGrouping: false });
const fig = (n: number): string => FIG.format(n);

function judgeRange(i: MarketingGoalCheckInput): [MarketingGoalVerdict,
  string] | MarketingGoalRefusal {
  const f = marketingForecast({ budget: i.budget,
    costPerResult: i.costPerResult });
  if (!f.ok) return { ok: false, message: f.message };
  const { low, mid, high } = f.results;
  const said = `the budget brings ${fig(low)} to ${fig(high)} results`
    + ` (middle ${fig(mid)}) against a goal of ${fig(i.goalResults)}`;
  if (i.goalResults > high) return ["unreachable", said];
  if (i.goalResults > mid) return ["stretch", said];
  return ["reachable", said];
}

function judgeCeiling(i: MarketingGoalCheckInput, implied: number):
string | null | MarketingGoalRefusal {
  if (!i.economics) return null;
  const b = marketingBreakEven(i.economics);
  if (!b.ok) return { ok: false, message: b.message };
  return implied > b.breakEvenCostPerResult
    ? `the implied cost per result ${fig(implied)} is above the `
      + `break-even ${fig(b.breakEvenCostPerResult)}` : null;
}

/** Works out the cost per result the stated budget implies for the
 * stated goal and flags a goal the evidence says it cannot reach. */
export function marketingCheckGoal(i: MarketingGoalCheckInput):
MarketingGoalCheck | MarketingGoalRefusal {
  if (!(i.budget > 0) || !(i.goalResults > 0)) {
    return { ok: false, message: "budget and goal must be above nought" };
  }
  const implied = i.budget / i.goalResults;
  const reasons = [`budget ${fig(i.budget)} / goal ${fig(i.goalResults)}`
    + ` = ${fig(implied)} per result`];
  let verdict: MarketingGoalVerdict = "not-judged";
  if (i.costPerResult) {
    const r = judgeRange(i);
    if (!Array.isArray(r)) return r;
    verdict = r[0]; reasons.push(r[1]);
  }
  const ceiling = judgeCeiling(i, implied);
  if (ceiling !== null && typeof ceiling === "object") return ceiling;
  if (ceiling !== null) { reasons.push(ceiling); verdict = "uneconomic"; }
  if (verdict === "not-judged") {
    reasons.push("no cost-per-result range was given, so the goal was "
      + "not judged against what budgets like this bring");
  }
  return { ok: true, impliedCostPerResult: implied, verdict,
    flagged: verdict === "unreachable" || verdict === "uneconomic",
    reasons };
}
