import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
  MARKETING_MAX_FILS, marketingFilsToMoney, marketingMoneyToFils,
  marketingPlanFits, marketingRateScaled, marketingSignedMoney,
  marketingTopUpPrice, marketingUsdToFils,
} from "../../src/marketing/plan-size";
import { RATE } from "./e6-kit";

const piece = (id: string, estimate: number) => ({ id, estimate });
const terms = { multiplier: 3, rate: RATE };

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
      fc.integer({ min: 1, max: 9 }), (micros, k) => {
        const rate = marketingRateScaled(RATE)!;
        const exact = (micros * k * 3.6725) / 10_000;
        const got = marketingUsdToFils(micros, rate, k);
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
    expect(marketingUsdToFils(Number.MAX_SAFE_INTEGER, rate, 9)).toBeNull();
    expect(marketingUsdToFils(1.5, rate)).toBeNull();
    expect(marketingUsdToFils(-1, rate)).toBeNull();
  });
  it("top-up and plan refuse sums past money, never a wrong sum", () => {
    const big = { id: "a", estimate: 200_000_000_000_000 };
    const t = marketingTopUpPrice({ ...terms, pieces: [big] });
    expect(t.ok ? "ok" : t.code).toBe("too-large");
    const mid = { id: "b", estimate: 50_000_000_000_000 };
    const many = Array.from({ length: 3 }, (_, i) => ({ ...mid,
      id: `m${i}` }));
    const s = marketingTopUpPrice({ ...terms, pieces: many });
    expect(s.ok ? "ok" : s.code).toBe("too-large");
    const f = marketingPlanFits({ ...terms, budget: "10.00",
      pieces: [big] });
    expect(f.ok ? "ok" : f.code).toBe("too-large");
  });
  it("any accepted sum is exact and within money", () => {
    fc.assert(fc.property(fc.array(fc.integer({ min: 0, max: 10 ** 11 }),
      { maxLength: 8 }), (ests) => {
      const r = marketingTopUpPrice({ ...terms,
        pieces: ests.map((e, i) => piece(`p${i}`, e)) });
      if (!r.ok) { expect(r.code).toBe("too-large"); return; }
      expect(Number.isSafeInteger(r.priceFils)).toBe(true);
      expect(r.priceFils).toBeLessThanOrEqual(MARKETING_MAX_FILS);
      expect(r.perPiece.reduce((a, b) => a + b, 0)).toBe(r.priceFils);
      expect(marketingMoneyToFils(r.price)).toBe(r.priceFils);
    }));
  });
});

describe("marketingTopUpPrice", () => {
  it("prices added pieces at estimate times the multiplier", () => {
    const r = marketingTopUpPrice({ ...terms,
      pieces: [piece("a", 1_000_000), piece("b", 40_000)] });
    expect(r).toMatchObject({ ok: true, price: "11.46" });
  });
  it("refuses a bad multiplier, rate or estimate", () => {
    const c = (o: object) => {
      const r = marketingTopUpPrice({ ...terms, pieces: [], ...o });
      return r.ok ? "ok" : r.code;
    };
    expect(c({ multiplier: 0.5 })).toBe("bad-multiplier");
    expect(c({ rate: { ...RATE, aedPerUsd: "x" } })).toBe("bad-rate");
    expect(c({ pieces: [piece("a", -1)] })).toBe("bad-estimate");
    expect(c({})).toBe("ok");
  });
});

describe("marketingPlanFits", () => {
  const pieces = [piece("a", 1_000_000), piece("b", 1_000_000),
    piece("c", 1_000_000)];
  it("fits when the sum of prices is within the budget", () => {
    const r = marketingPlanFits({ ...terms, budget: "40.00", pieces });
    expect(r).toMatchObject({ ok: true, fits: true, sum: "33.06",
      remaining: "6.94", doNotFit: [] });
  });
  it("names the pieces that do not fit, last first", () => {
    const r = marketingPlanFits({ ...terms, budget: "15.00", pieces });
    expect(r).toMatchObject({ fits: false, remaining: "0.00",
      doNotFit: ["c", "b"] });
  });
  it("refuses a budget that is not money", () => {
    const r = marketingPlanFits({ ...terms, budget: "x", pieces });
    expect(r.ok ? "ok" : r.code).toBe("bad-money");
  });
  it("keeps what is left within the budget for any plan", () => {
    fc.assert(fc.property(fc.array(fc.integer({ min: 0, max: 5_000_000 }),
      { maxLength: 12 }), fc.integer({ min: 0, max: 100_000 }),
    (ests, fils) => {
      const r = marketingPlanFits({ ...terms,
        budget: marketingFilsToMoney(fils)!,
        pieces: ests.map((e, i) => piece(`p${i}`, e)) });
      if (!r.ok) throw new Error(r.code);
      expect(r.remainingFils).toBeGreaterThanOrEqual(0);
      expect(r.fits).toBe(r.sumFils <= fils);
      expect(r.fits ? r.doNotFit.length : 1).toBe(r.fits ? 0 : 1);
    }));
  });
});
