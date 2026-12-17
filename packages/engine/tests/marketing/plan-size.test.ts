import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
  MARKETING_MAX_FILS, marketingFilsToMoney, marketingMoneyToFils,
  marketingRateScaled, marketingSignedMoney, marketingUsdToFils,
} from "../../src/marketing/plan-size";
import { RATE } from "./e6-kit";

describe("money helpers", () => {
  it("round half up to a fil", () => {
    const r = (a: string) =>
      marketingRateScaled({ ...RATE, aedPerUsd: a })!;
    expect(marketingUsdToFils(1_000_000, r("0.005"))).toBe(1);
    expect(marketingUsdToFils(1_000_000, r("0.004"))).toBe(0);
    expect(marketingUsdToFils(1_000_000, r("3.6725"))).toBe(367);
    expect(marketingUsdToFils(1_000_000, r("3.6750"))).toBe(368);
  });
  it("turn money to fils and back without loss", () => {
    fc.assert(fc.property(fc.integer({ min: 0, max: 99_999_999_999 }),
      (f) => {
        const m = marketingFilsToMoney(f);
        expect(marketingMoneyToFils(m!)).toBe(f);
      }));
    expect(marketingMoneyToFils("1.5")).toBeNull();
  });
  it("lose or create no fil beyond one half-up rounding", () => {
    fc.assert(fc.property(fc.integer({ min: 0, max: 10 ** 12 }),
      (micros) => {
        const rate = marketingRateScaled(RATE)!;
        const exact = (micros * 3.6725) / 10_000;
        const got = marketingUsdToFils(micros, rate);
        expect(Math.abs(got! - exact)).toBeLessThanOrEqual(0.5000001);
      }));
  });
});

describe("size guards", () => {
  it("money formatting validates its input", () => {
    expect(marketingFilsToMoney(-1)).toBeNull();
    expect(marketingFilsToMoney(1.5)).toBeNull();
    expect(marketingFilsToMoney(MARKETING_MAX_FILS + 1)).toBeNull();
    expect(marketingFilsToMoney(MARKETING_MAX_FILS)).toBe("999999999.99");
    expect(marketingSignedMoney(-305)).toBe("-3.05");
    expect(marketingSignedMoney(Number.NaN)).toBeNull();
    expect(marketingSignedMoney(-MARKETING_MAX_FILS - 1)).toBeNull();
  });
  it("a conversion past what money holds is null, not a float", () => {
    const rate = marketingRateScaled(RATE)!;
    expect(marketingUsdToFils(Number.MAX_SAFE_INTEGER, rate)).toBeNull();
    expect(marketingUsdToFils(1.5, rate)).toBeNull();
    expect(marketingUsdToFils(-1, rate)).toBeNull();
  });
  it("a cost is converted at the rate and never scaled (4ml)", () => {
    const rate = marketingRateScaled(RATE)!;
    expect(marketingUsdToFils(1_000_000, rate)).toBe(367);
  });
});
