// The sums of a paid plan, each redone from the plan's own figures.
// A check is made only when every figure it needs is in the plan;
// what could not be checked is listed, never passed.
import { amClose, am2 } from "./admath-input";

/** The figures of one plan line (a campaign or an ad set). */
export type MarketingPlanLine = {
  name: string; budget?: number | undefined; share?: number | undefined;
  days?: number | undefined; dailyBudget?: number | undefined;
  costPerResult?: number | undefined; results?: number | undefined;
  valuePerResult?: number | undefined; revenue?: number | undefined;
};

/** The figures of a plan. */
export type MarketingPlanFigures = {
  totalBudget?: number | undefined; lines: MarketingPlanLine[];
  totalResults?: number | undefined; blendedCostPerResult?: number
    | undefined;
  totalRevenue?: number | undefined; roas?: number | undefined;
  breakEvenRoas?: number | undefined; claimsProfitable?: boolean
    | undefined;
  /** The share two figures may differ by, for rounding; 0.005. */
  tolerance?: number | undefined;
};

/** One redone sum. */
export type MarketingPlanCheck = {
  id: string; where: string; says: string; stated: number | string;
  computed: number | string; ok: boolean;
};

const sum = (xs: number[]) => xs.reduce((s, x) => s + x, 0);
const all = <T>(xs: (T | undefined)[]): xs is T[] =>
  xs.every((x) => x !== undefined);

/** A numeric check of a stated figure against the one computed. */
export function planNumber(id: string, where: string, says: string,
  stated: number, computed: number, abs: number, rel: number):
  MarketingPlanCheck {
  return { id, where, says, stated: am2(stated),
    computed: am2(computed), ok: amClose(stated, computed, abs, rel) };
}

/** The checks that need only one line. */
export function lineChecks(l: MarketingPlanLine, rel: number):
  MarketingPlanCheck[] {
  const out: MarketingPlanCheck[] = [];
  if (all([l.days, l.dailyBudget, l.budget]) && l.days !== undefined
    && l.dailyBudget !== undefined && l.budget !== undefined) {
    out.push(planNumber("days-times-daily", l.name,
      "days x daily budget = budget", l.budget, l.days * l.dailyBudget,
      0.5, rel));
  }
  if (l.budget !== undefined && l.costPerResult !== undefined
    && l.results !== undefined) {
    out.push(planNumber("budget-over-cost", l.name,
      "budget / cost per result = results", l.results,
      l.budget / l.costPerResult, 0.5, rel));
  }
  if (l.results !== undefined && l.valuePerResult !== undefined
    && l.revenue !== undefined) {
    out.push(planNumber("results-times-value", l.name,
      "results x value per result = revenue", l.revenue,
      l.results * l.valuePerResult, 0.5, rel));
  }
  return out;
}

function totalOf(p: MarketingPlanFigures,
  pick: (l: MarketingPlanLine) => number | undefined): number | undefined {
  const xs = p.lines.map(pick);
  return all(xs) ? sum(xs) : undefined;
}

/** The checks across lines and totals. */
export function totalChecks(p: MarketingPlanFigures, rel: number):
  MarketingPlanCheck[] {
  const out: MarketingPlanCheck[] = [];
  const budget = totalOf(p, (l) => l.budget);
  const results = totalOf(p, (l) => l.results);
  const revenue = totalOf(p, (l) => l.revenue);
  const add = (id: string, says: string, stated: number | undefined,
    computed: number | undefined, abs: number) => {
    if (stated !== undefined && computed !== undefined) {
      out.push(planNumber(id, "plan", says, stated, computed, abs, rel));
    }
  };
  add("lines-sum-budget", "lines add up to the total budget",
    p.totalBudget, budget, 0.5);
  add("lines-sum-results", "lines add up to the total results",
    p.totalResults, results, 0.5);
  add("lines-sum-revenue", "lines add up to the total revenue",
    p.totalRevenue, revenue, 0.5);
  const money = p.totalBudget ?? budget;
  const got = p.totalResults ?? results;
  if (money !== undefined && got !== undefined && got > 0) {
    add("blended-cost", "total budget / total results = blended cost",
      p.blendedCostPerResult, money / got, 0.01);
  }
  const rev = p.totalRevenue ?? revenue;
  if (money !== undefined && rev !== undefined && money > 0) {
    add("roas", "total revenue / total budget = ROAS", p.roas,
      rev / money, 0.01);
  }
  return out;
}

/** The checks of shares: each line's, and their sum. */
export function shareChecks(p: MarketingPlanFigures, rel: number):
  MarketingPlanCheck[] {
  const out: MarketingPlanCheck[] = [];
  const money = p.totalBudget ?? totalOf(p, (l) => l.budget);
  for (const l of p.lines) {
    if (l.share !== undefined && l.budget !== undefined && money) {
      out.push(planNumber("share-of-budget", l.name,
        "budget / total budget = share", l.share, l.budget / money,
        0.005, rel));
    }
  }
  const shares = p.lines.map((l) => l.share);
  if (all(shares)) {
    out.push(planNumber("shares-sum", "plan", "shares add up to one", 1,
      sum(shares), 0.005, rel));
  }
  return out;
}

/** The claim of profit against the break-even. */
export function profitCheck(p: MarketingPlanFigures):
  MarketingPlanCheck[] {
  if (p.claimsProfitable === undefined || p.roas === undefined
    || p.breakEvenRoas === undefined) return [];
  const above = p.roas > p.breakEvenRoas;
  return [{ id: "profit-claim", where: "plan",
    says: "profit is claimed only above the break-even ROAS",
    stated: p.claimsProfitable ? "profitable" : "not profitable",
    computed: above ? "above break-even" : "at or below break-even",
    ok: p.claimsProfitable === above }];
}
