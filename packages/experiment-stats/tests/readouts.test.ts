import { describe, expect, it } from "vitest";
import {
  bayesConversion, bayesMeans, betaChanceToBeat, conversionArm, readout,
  sampleRatioMismatch, welch,
} from "../src";

describe("sample ratio mismatch", () => {
  it("matches the hand sum for 1000 vs 1100 on a 50/50 plan", () => {
    // expected 1050 each; chi2 = 2 * 50^2 / 1050 = 4.7619, p = 0.0291
    const r = sampleRatioMismatch([1000, 1100]);
    expect(r.chiSquare).toBeCloseTo(4.7619, 4);
    expect(r.pValue).toBeCloseTo(0.0291, 3);
    expect(r.mismatch).toBe(false); // above the 0.001 alarm
  });
  it("raises the alarm on a clear mismatch", () => {
    expect(sampleRatioMismatch([5000, 5400]).mismatch).toBe(true);
  });
  it("respects an uneven plan", () => {
    const r = sampleRatioMismatch([900, 100], [9, 1]);
    expect(r.chiSquare).toBeCloseTo(0, 10);
  });
});

describe("Welch test", () => {
  it("matches a worked example by hand", () => {
    // n=50 each, means 10 and 10.8, variances 16 and 25.
    const r = welch(
      { n: 50, mean: 10, variance: 16 }, { n: 50, mean: 10.8, variance: 25 });
    expect(r.standardError).toBeCloseTo(Math.sqrt(0.82), 8);
    expect(r.tStatistic).toBeCloseTo(0.8 / Math.sqrt(0.82), 8);
    expect(r.degreesOfFreedom).toBeCloseTo(93.495, 2);
    // normal tail is 0.377; the t tail with 93 df is a little fatter
    expect(r.pValue).toBeGreaterThan(0.377);
    expect(r.pValue).toBeLessThan(0.381);
  });
  it("conversion arms: 200/2000 vs 250/2000", () => {
    const r = welch(conversionArm(2000, 200), conversionArm(2000, 250));
    expect(r.difference).toBeCloseTo(0.025, 10);
    expect(r.relativeLift).toBeCloseTo(0.25, 10);
    expect(r.pValue).toBeGreaterThan(0.01);
    expect(r.pValue).toBeLessThan(0.025);
  });
});

describe("Bayesian", () => {
  it("is exact for Beta(1,1) against Beta(2,1): 2/3", () => {
    const p = betaChanceToBeat({ alpha: 1, beta: 1 }, { alpha: 2, beta: 1 });
    expect(p).toBeCloseTo(2 / 3, 5);
  });
  it("is one half for identical data", () => {
    const r = bayesConversion(1000, 100, 1000, 100);
    expect(r.chanceToBeat).toBeCloseTo(0.5, 6);
    expect(r.expectedLossShipping).toBeCloseTo(r.expectedLossStaying, 3);
  });
  it("loss shrinks as the evidence grows", () => {
    const small = bayesConversion(200, 20, 200, 30);
    const big = bayesConversion(20000, 2000, 20000, 3000);
    expect(big.expectedLossShipping).toBeLessThan(small.expectedLossShipping);
    expect(big.chanceToBeat).toBeGreaterThan(0.999);
  });
  it("revenue closed form: zero difference gives s * pdf(0)", () => {
    const a = { n: 100, mean: 5, variance: 4 };
    const r = bayesMeans(a, a);
    const se = Math.sqrt(0.08);
    expect(r.expectedLossStaying).toBeCloseTo(se / Math.sqrt(2 * Math.PI), 10);
    expect(r.chanceToBeat).toBeCloseTo(0.5, 12);
  });
});

describe("readout", () => {
  it("blocks on a split mismatch", () => {
    const r = readout({ kind: "conversion",
      control: { visitors: 5000, conversions: 500 },
      treatment: { visitors: 5600, conversions: 700 } });
    expect(r.verdict).toBe("blocked");
  });
  it("calls a clear win and says nothing is proven for a tie", () => {
    const win = readout({ kind: "conversion",
      control: { visitors: 10000, conversions: 1000 },
      treatment: { visitors: 10050, conversions: 1250 } });
    expect(win.verdict).toBe("treatment-better");
    const tie = readout({ kind: "conversion",
      control: { visitors: 1000, conversions: 100 },
      treatment: { visitors: 1000, conversions: 104 } });
    expect(tie.verdict).toBe("no-call");
    expect(tie.notes.join(" ")).toContain("not proof of no effect");
  });
  it("reads revenue values", () => {
    const r = readout({ kind: "revenue",
      control: { values: [0, 0, 10, 0, 20, 0, 0, 5] },
      treatment: { values: [0, 12, 10, 0, 25, 0, 8, 5] } });
    expect(r.frequentist.difference).toBeGreaterThan(0);
  });
});
