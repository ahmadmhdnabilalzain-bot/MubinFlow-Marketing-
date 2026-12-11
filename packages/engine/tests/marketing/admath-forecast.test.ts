import { describe, expect, it } from "vitest";
import { marketingForecast } from "../../src/marketing/admath-forecast";

// Worked by hand, budget 10,000.
// By cost per result 40 / 50 / 80:
//   low results = 10,000 / 80 = 125; mid = 10,000 / 50 = 200;
//   high = 10,000 / 40 = 250
// By clicks: cost per click 2 / 2.5 / 4, click-to-result 0.05 / 0.08 /
// 0.10:
//   low = 10,000 / 4 x 0.05 = 125; mid = 10,000 / 2.5 x 0.08 = 320;
//   high = 10,000 / 2 x 0.10 = 500
// With AED 150 a result: revenue mid = 320 x 150 = 48,000, ROAS 4.8;
//   low 125 x 150 = 18,750, ROAS 1.875; high 500 x 150 = 75,000, 7.5
describe("forecast", () => {
  it("turns a budget into results from the cost per result", () => {
    const f = marketingForecast({ budget: 10000,
      costPerResult: { low: 40, mid: 50, high: 80 } });
    if (!f.ok) throw new Error("refused");
    expect(f.results.low).toBeCloseTo(125, 10);
    expect(f.results.mid).toBeCloseTo(200, 10);
    expect(f.results.high).toBeCloseTo(250, 10);
    expect(f.note).toMatch(/not a chance/);
  });
  it("turns a budget into results through clicks", () => {
    const f = marketingForecast({ budget: 10000,
      costPerClick: { low: 2, mid: 2.5, high: 4 },
      clickToResult: { low: 0.05, mid: 0.08, high: 0.1 },
      valuePerResult: 150 });
    if (!f.ok) throw new Error("refused");
    expect(f.results.low).toBeCloseTo(125, 10);
    expect(f.results.mid).toBeCloseTo(320, 10);
    expect(f.results.high).toBeCloseTo(500, 10);
    expect(f.revenue?.mid).toBeCloseTo(48000, 6);
    expect(f.roas?.low).toBeCloseTo(1.875, 10);
    expect(f.roas?.mid).toBeCloseTo(4.8, 10);
    expect(f.roas?.high).toBeCloseTo(7.5, 10);
  });
  it("keeps low at or under mid at or under high", () => {
    const f = marketingForecast({ budget: 5000,
      costPerResult: { low: 10, mid: 10, high: 10 } });
    if (!f.ok) throw new Error("refused");
    expect(f.results.low).toBe(f.results.high);
  });
  it("refuses a range out of order", () => {
    const f = marketingForecast({ budget: 10000,
      costPerResult: { low: 80, mid: 50, high: 40 } });
    expect(f.ok).toBe(false);
  });
  it("refuses both ways at once, neither, or half the clicks", () => {
    const range = { low: 1, mid: 2, high: 3 };
    for (const bad of [{ budget: 10, costPerResult: range,
      costPerClick: range, clickToResult: { low: 0.1, mid: 0.2, high: 0.3 } },
    { budget: 10 }, { budget: 10, costPerClick: range }]) {
      expect(marketingForecast(bad).ok).toBe(false);
    }
  });
  it("refuses nought cost, nought budget and a rate above one", () => {
    expect(marketingForecast({ budget: 0, costPerResult:
      { low: 1, mid: 2, high: 3 } }).ok).toBe(false);
    expect(marketingForecast({ budget: 10, costPerResult:
      { low: 0, mid: 2, high: 3 } }).ok).toBe(false);
    expect(marketingForecast({ budget: 10,
      costPerClick: { low: 1, mid: 2, high: 3 },
      clickToResult: { low: 0.5, mid: 1.5, high: 2 } }).ok).toBe(false);
  });
  it("refuses a budget too small to reach one result at the low end", () => {
    const f = marketingForecast({ budget: 30,
      costPerResult: { low: 10, mid: 20, high: 40 } });
    expect(f).toMatchObject({ ok: false, code: "cannot-compute" });
  });
});
