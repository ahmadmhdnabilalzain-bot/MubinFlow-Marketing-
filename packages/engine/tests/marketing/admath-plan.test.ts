import { describe, expect, it } from "vitest";
import { marketingCheckPlan } from "../../src/marketing/admath-plan";

// A plan worked by hand. Total budget 10,000 in two lines.
//   Line A: 6,000 = 30 days x 200; cost per result 40: 6,000 / 40 =
//   150 results; value 120 a result: 150 x 120 = 18,000; share 0.6
//   Line B: 4,000 = 20 days x 200; cost per result 50: 4,000 / 50 =
//   80 results; value 100: 80 x 100 = 8,000; share 0.4
//   Totals: budget 10,000; results 230; revenue 26,000
//   blended cost = 10,000 / 230 = 43.478; ROAS = 26,000 / 10,000 = 2.6
const good = {
  totalBudget: 10000, totalResults: 230, totalRevenue: 26000,
  blendedCostPerResult: 43.48, roas: 2.6, breakEvenRoas: 2.5,
  claimsProfitable: true,
  lines: [
    { name: "line-a", budget: 6000, days: 30, dailyBudget: 200,
      costPerResult: 40, results: 150, valuePerResult: 120,
      revenue: 18000, share: 0.6 },
    { name: "line-b", budget: 4000, days: 20, dailyBudget: 200,
      costPerResult: 50, results: 80, valuePerResult: 100,
      revenue: 8000, share: 0.4 },
  ],
};
const run = (p: unknown) => {
  const r = marketingCheckPlan(p);
  if (!r.ok) throw new Error(r.message);
  return r;
};
const names = (p: unknown) => run(p).failing.map((c) => c.id + "@"
  + c.where);

describe("plan checker", () => {
  it("passes a plan whose sums add up", () => {
    const r = run(good);
    expect(r.failing).toEqual([]);
    expect(r.adds).toBe(true);
    expect(r.checked).toBe(15);
    expect(r.note).toMatch(/sums only/);
  });
  it("names a line that does not add to the total budget", () => {
    const p = { ...good, totalBudget: 11000 };
    expect(names(p)).toContain("lines-sum-budget@plan");
  });
  it("names days times daily budget that does not equal the budget", () => {
    const p = structuredClone(good);
    p.lines[1]!.days = 25;
    expect(names(p)).toEqual(["days-times-daily@line-b"]);
  });
  it("names budget over cost that does not equal the results", () => {
    const p = structuredClone(good);
    p.lines[0]!.results = 160;
    const f = names(p);
    expect(f).toContain("budget-over-cost@line-a");
    expect(f).toContain("lines-sum-results@plan");
  });
  it("names revenue, shares and blended cost, each by itself", () => {
    const a = structuredClone(good);
    a.lines[0]!.revenue = 20000;
    expect(names(a)).toContain("results-times-value@line-a");
    const b = structuredClone(good);
    b.lines[0]!.share = 0.7;
    expect(names(b)).toEqual(["share-of-budget@line-a", "shares-sum@plan"]);
    expect(names({ ...good, blendedCostPerResult: 40 }))
      .toEqual(["blended-cost@plan"]);
    expect(names({ ...good, roas: 3 })).toEqual(["roas@plan",
      "profit-claim@plan"].slice(0, 1));
  });
  it("names a claim of profit at or below the break-even", () => {
    const p = { ...good, breakEvenRoas: 2.6 };
    expect(names(p)).toEqual(["profit-claim@plan"]);
    expect(names({ ...good, claimsProfitable: false, breakEvenRoas: 2.6 }))
      .toEqual([]);
  });
  it("allows a rounding the size of the tolerance, no more", () => {
    const p = structuredClone(good);
    p.lines[0]!.results = 151;
    p.totalResults = 231;
    expect(names(p)).toContain("budget-over-cost@line-a");
    const q = structuredClone(good);
    q.totalBudget = 10003;
    expect(names(q)).toEqual([]);
  });
  it("checks only what its figures allow, and says when none", () => {
    const r = run({ lines: [{ name: "x", budget: 100 }] });
    expect(r.checked).toBe(0);
    expect(r.adds).toBe(false);
    expect(r.note).toMatch(/nothing could be checked/);
    expect(run({ totalBudget: 100, lines: [{ name: "x" }] }).checked)
      .toBe(0);
  });
  it("does not total lines when one has no budget", () => {
    const p = structuredClone(good);
    delete (p.lines[1] as { budget?: number }).budget;
    p.totalBudget = 1;
    expect(names(p)).not.toContain("lines-sum-budget@plan");
  });
  it("refuses a plan that is not one", () => {
    for (const bad of [{ lines: [] }, { lines: [{ budget: 5 }] }, null,
      { lines: [{ name: "x", budget: -1 }] }, { totalBudget: 5 },
      { lines: [{ name: "x", costPerResult: 0 }] }, 7]) {
      expect(marketingCheckPlan(bad).ok).toBe(false);
    }
  });
});
