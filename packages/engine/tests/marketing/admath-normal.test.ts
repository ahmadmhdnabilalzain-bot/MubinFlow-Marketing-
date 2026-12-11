import { describe, expect, it } from "vitest";
import {
  marketingErfc, marketingNormalCdf, marketingNormalQuantile,
} from "../../src/marketing/admath-normal";

// Known values, from the standard normal table: P(Z <= 1.96) =
// 0.97500, P(Z <= 1.5) = 0.93319, P(Z <= 0) = 0.5; the 97.5th
// percentile is 1.95996, the 80th is 0.84162, the 90th is 1.28155.
describe("normal distribution", () => {
  it("gives the table values", () => {
    expect(marketingNormalCdf(0)).toBeCloseTo(0.5, 12);
    expect(marketingNormalCdf(1.96)).toBeCloseTo(0.97500, 4);
    expect(marketingNormalCdf(1.5)).toBeCloseTo(0.93319, 4);
    expect(marketingNormalCdf(-1.5)).toBeCloseTo(0.06681, 4);
  });
  it("gives the quantiles the pack quotes", () => {
    expect(marketingNormalQuantile(0.975)).toBeCloseTo(1.95996, 4);
    expect(marketingNormalQuantile(0.8)).toBeCloseTo(0.84162, 4);
    expect(marketingNormalQuantile(0.9)).toBeCloseTo(1.28155, 4);
    expect(marketingNormalQuantile(0.5)).toBeCloseTo(0, 10);
  });
  it("is its own inverse across the range, tails included", () => {
    for (const p of [1e-9, 1e-4, 0.01, 0.3, 0.5, 0.77, 0.99, 1 - 1e-6]) {
      expect(marketingNormalCdf(marketingNormalQuantile(p)))
        .toBeCloseTo(p, 9);
    }
  });
  it("answers NaN outside 0 and 1, and for NaN", () => {
    for (const p of [0, 1, -1, 2, Number.NaN]) {
      expect(marketingNormalQuantile(p)).toBeNaN();
    }
    expect(marketingErfc(Number.NaN)).toBeNaN();
  });
  it("joins the two methods of the error function without a jump", () => {
    const a = marketingErfc(2.4999999);
    const b = marketingErfc(2.5000001);
    expect(Math.abs(a - b)).toBeLessThan(1e-9);
  });
});
