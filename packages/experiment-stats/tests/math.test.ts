import { describe, expect, it } from "vitest";
import { chiSquareSf, normCdf, normQuantile, tCdf, tQuantile } from "../src";

describe("special functions against published tables", () => {
  it("normal", () => {
    expect(normCdf(1.96)).toBeCloseTo(0.9750021, 6);
    expect(normCdf(0)).toBeCloseTo(0.5, 12);
    expect(normQuantile(0.975)).toBeCloseTo(1.959964, 5);
    expect(normQuantile(0.8)).toBeCloseTo(0.841621, 5);
    expect(normQuantile(0.001)).toBeCloseTo(-3.090232, 5);
  });
  it("chi-square critical values give 0.05", () => {
    expect(chiSquareSf(3.841459, 1)).toBeCloseTo(0.05, 5);
    expect(chiSquareSf(5.991465, 2)).toBeCloseTo(0.05, 5);
    expect(chiSquareSf(7.814728, 3)).toBeCloseTo(0.05, 5);
    expect(chiSquareSf(10.827566, 1)).toBeCloseTo(0.001, 5);
  });
  it("student t", () => {
    expect(tQuantile(0.975, 10)).toBeCloseTo(2.228139, 5);
    expect(tQuantile(0.975, 30)).toBeCloseTo(2.042272, 5);
    expect(tCdf(2.228139, 10)).toBeCloseTo(0.975, 5);
    expect(tCdf(-1, 1)).toBeCloseTo(0.25, 8); // Cauchy: 1/2 - atan(1)/pi
  });
});
