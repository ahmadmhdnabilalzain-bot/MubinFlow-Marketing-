import { describe, expect, it } from "vitest";
import {
  marketingAdProfit, marketingBreakEven,
} from "../../src/marketing/admath-economics";

// Worked by hand. A sale brings AED 200 at a 40 percent margin:
//   contribution = 200 x 0.40 = 80
//   break-even ROAS = 200 / 80 = 2.5 (also 1 / 0.40)
// One lead in four becomes a sale (close rate 0.25):
//   break-even cost per lead = 80 x 0.25 = 20; four leads per sale
// To keep 10 percent of revenue as profit:
//   target ROAS = 1 / (0.40 - 0.10) = 3.3333
//   target cost per lead = 200 x 0.30 x 0.25 = 15
describe("break-even", () => {
  const r = marketingBreakEven({ price: 200, margin: 0.4,
    closeRate: 0.25, wantedProfit: 0.1 });
  if (!r.ok) throw new Error("refused");
  it("gives the contribution and the break-even figures", () => {
    expect(r.contributionPerSale).toBeCloseTo(80, 10);
    expect(r.breakEvenCostPerSale).toBeCloseTo(80, 10);
    expect(r.breakEvenCostPerResult).toBeCloseTo(20, 10);
    expect(r.breakEvenRoas).toBeCloseTo(2.5, 10);
    expect(r.resultsPerSale).toBeCloseTo(4, 10);
  });
  it("gives the target that leaves the profit wanted", () => {
    expect(r.target?.roas).toBeCloseTo(3.3333333, 6);
    expect(r.target?.costPerResult).toBeCloseTo(15, 10);
  });
  it("shows its workings in words", () => {
    expect(r.workings[0]).toBe("contribution per sale = 200 x 0.4 = 80");
  });
  it("takes a result to be a sale when no close rate is given", () => {
    const s = marketingBreakEven({ price: 200, margin: 0.4 });
    if (!s.ok) throw new Error("refused");
    expect(s.breakEvenCostPerResult).toBeCloseTo(80, 10);
    expect(s.target).toBeUndefined();
  });
  it("refuses figures that cannot be", () => {
    for (const bad of [{ price: 0, margin: 0.4 }, { price: 200, margin: 0 },
      { price: 200, margin: 1.2 }, { price: 200, margin: 0.4, closeRate: 0 },
      { price: -5, margin: 0.4 }, { margin: 0.4 }, "x", null,
      { price: 200, margin: 0.4, extra: 1 }]) {
      const x = marketingBreakEven(bad);
      expect(x.ok).toBe(false);
    }
  });
  it("refuses a profit wanted at or above the margin", () => {
    const x = marketingBreakEven({ price: 200, margin: 0.4,
      wantedProfit: 0.4 });
    expect(x).toMatchObject({ ok: false, code: "cannot-compute" });
  });
  it("refuses a hostile object", () => {
    const evil = { get price(): number { throw new Error("no"); } };
    expect(marketingBreakEven(evil)).toMatchObject({ ok: false });
  });
});

// Spend 1,000 brought revenue 3,000 at a 40 percent margin:
//   ROAS = 3,000 / 1,000 = 3.0, above the break-even 2.5
//   profit = 3,000 x 0.40 - 1,000 = 200
// Revenue 2,000 at the same spend: ROAS 2.0 < 2.5; profit = 800 -
// 1,000 = -200.
describe("ad profit", () => {
  it("is above break-even at ROAS 3 and below it at ROAS 2", () => {
    const a = marketingAdProfit({ spend: 1000, revenue: 3000, margin: 0.4 });
    expect(a).toMatchObject({ ok: true, aboveBreakEven: true });
    expect(a.ok).toBe(true);
    if (a.ok) {
      expect(a.roas).toBeCloseTo(3, 10);
      expect(a.profit).toBeCloseTo(200, 10);
    }
    const b = marketingAdProfit({ spend: 1000, revenue: 2000, margin: 0.4 });
    expect(b.ok).toBe(true);
    if (b.ok) {
      expect(b.aboveBreakEven).toBe(false);
      expect(b.profit).toBeCloseTo(-200, 10);
    }
  });
  it("refuses no spend, as it would divide by nought", () => {
    expect(marketingAdProfit({ spend: 0, revenue: 5, margin: 0.4 }).ok)
      .toBe(false);
  });
});
