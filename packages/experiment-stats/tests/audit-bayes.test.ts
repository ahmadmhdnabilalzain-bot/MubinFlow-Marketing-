import { describe, expect, it } from "vitest";
import { betaChanceToBeat } from "../src";

describe("the chance to beat on a large test", () => {
  it.each([1e4, 1e6, 1e7])("two equal arms of %d are a half", (n) => {
    const a = { alpha: n * 0.02 + 1, beta: n * 0.98 + 1 };
    expect(betaChanceToBeat(a, a)).toBeCloseTo(0.5, 3);
  });
  it("a clear winner of a large test is near certain", () => {
    const a = { alpha: 20_001, beta: 980_001 };
    const b = { alpha: 21_001, beta: 979_001 };
    expect(betaChanceToBeat(a, b)).toBeGreaterThan(0.999);
    expect(betaChanceToBeat(a, b)).toBeLessThanOrEqual(1.001);
  });
});
