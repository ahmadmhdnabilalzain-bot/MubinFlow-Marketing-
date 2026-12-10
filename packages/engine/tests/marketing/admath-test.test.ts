import { describe, expect, it } from "vitest";
import {
  marketingMde, marketingSampleSize, marketingSignificance,
} from "../../src/marketing/admath-test";

// Worked by hand with the house settings (two-sided 5 percent, 80
// percent power, unpooled variances), z values 1.96 and 0.8416:
//   (1.96 + 0.8416)^2 = 2.8016^2 = 7.84896
// Example A, a landing page 4.0 to 4.8 percent, delta 0.008:
//   0.04 x 0.96 = 0.0384; 0.048 x 0.952 = 0.045696; sum 0.084096
//   n = 7.84896 x 0.084096 / 0.000064 = 10,313.5, so 10,314 a group
//   (the pack's 10,314). With 0.9 power: (1.96 + 1.2816)^2 = 10.5075
//   n = 10.5075 x 0.084096 / 0.000064 = 13,807.5, so 13,808
// Example B, 10.2 to 13.2 percent, delta 0.03:
//   0.102 x 0.898 = 0.091596; 0.132 x 0.868 = 0.114576; sum 0.206172
//   n = 7.84896 x 0.206172 / 0.0009 = 1,798.04: the pack quotes 1,798
//   to the nearest; whole visitors need 1,799, so the answer rounds up
// Example C, 4.0 to 6.0 percent, delta 0.02: sum 0.0384 + 0.0564 = 0.0948
//   n = 7.84896 x 0.0948 / 0.0004 = 1,860.2, so 1,861 (pack: 1,860)
describe("sample size", () => {
  const size = (a: object) => {
    const r = marketingSampleSize(a);
    if (!r.ok) throw new Error(r.message);
    return r;
  };
  it("matches example A", () => {
    const r = size({ baseline: 0.04, target: 0.048 });
    expect(r.exactPerGroup).toBeCloseTo(10313.5, 0);
    expect(r.perGroup).toBe(10314);
    expect(r.total).toBe(20628);
    expect(r.delta).toBeCloseTo(0.008, 10);
  });
  it("matches example A at 90 percent power", () => {
    expect(size({ baseline: 0.04, target: 0.048, power: 0.9 }).perGroup)
      .toBe(13808);
  });
  it("matches example B and rounds up", () => {
    const r = size({ baseline: 0.102, target: 0.132 });
    expect(r.exactPerGroup).toBeCloseTo(1798.04, 1);
    expect(r.perGroup).toBe(1799);
  });
  it("matches example C", () => {
    expect(size({ baseline: 0.04, target: 0.06 }).perGroup).toBe(1861);
  });
  it("takes a relative lift as the target", () => {
    const r = size({ baseline: 0.04, relativeLift: 0.2 });
    expect(r.target).toBeCloseTo(0.048, 10);
    expect(r.perGroup).toBe(10314);
  });
  it("gives the weeks a test needs at a weekly traffic", () => {
    // 20,628 visitors in all at 3,000 a month (about 692 a week)
    // is 20,628 / 692 = 29.8, so 30 weeks.
    expect(size({ baseline: 0.04, target: 0.048, perWeek: 692 }).weeks)
      .toBe(30);
  });
  it("needs fewer for a bigger change and for a smaller alpha more", () => {
    const small = size({ baseline: 0.04, target: 0.048 }).perGroup;
    expect(size({ baseline: 0.04, target: 0.06 }).perGroup).toBeLessThan(
      small);
    expect(size({ baseline: 0.04, target: 0.048, alpha: 0.01 }).perGroup)
      .toBeGreaterThan(small);
  });
  it("works for a fall as for a rise", () => {
    expect(size({ baseline: 0.048, target: 0.04 }).perGroup)
      .toBeGreaterThan(0);
  });
  it("refuses what has no answer", () => {
    for (const bad of [{ baseline: 0.04, target: 0.04 },
      { baseline: 0.04 }, { baseline: 0.04, target: 0.05,
        relativeLift: 0.1 }, { baseline: 0, target: 0.1 },
    { baseline: 1, target: 0.5 }, { baseline: 0.5, relativeLift: 1 },
    { baseline: 0.04, target: 0.05, power: 0.4 },
    { baseline: 0.04, target: 0.05, alpha: 0 }]) {
      expect(marketingSampleSize(bad).ok).toBe(false);
    }
  });
});

// Minimum detectable effect, by hand. From 3.0 percent with 8,052 a
// group: for a 0.8 point rise to 3.8 percent the formula gives
//   0.03 x 0.97 = 0.0291; 0.038 x 0.962 = 0.036556; sum 0.065656
//   n = 7.84896 x 0.065656 / 0.000064 = 8,052.0
// so 8,052 a group finds exactly a 0.8 point rise.
describe("minimum detectable effect", () => {
  it("inverts the sample size", () => {
    const r = marketingMde({ baseline: 0.03, perGroup: 8052 });
    if (!r.ok) throw new Error(r.message);
    expect(r.absolute).toBeCloseTo(0.008, 4);
    expect(r.relative).toBeCloseTo(0.2667, 3);
    expect(r.target).toBeCloseTo(0.038, 4);
  });
  it("is the sample size's own answer when run the other way", () => {
    const s = marketingSampleSize({ baseline: 0.05, target: 0.065 });
    if (!s.ok) throw new Error(s.message);
    const m = marketingMde({ baseline: 0.05, perGroup: s.perGroup });
    if (!m.ok) throw new Error(m.message);
    expect(m.absolute).toBeCloseTo(0.015, 3);
  });
  it("grows as the groups shrink", () => {
    const a = marketingMde({ baseline: 0.05, perGroup: 2000 });
    const b = marketingMde({ baseline: 0.05, perGroup: 500 });
    if (a.ok && b.ok) expect(b.absolute).toBeGreaterThan(a.absolute);
    else throw new Error("refused");
  });
  it("refuses groups too small to find anything", () => {
    expect(marketingMde({ baseline: 0.5, perGroup: 3 })).toMatchObject({
      ok: false, code: "cannot-compute" });
  });
  it("refuses a bad baseline or group", () => {
    expect(marketingMde({ baseline: 0, perGroup: 100 }).ok).toBe(false);
    expect(marketingMde({ baseline: 0.1, perGroup: 1 }).ok).toBe(false);
  });
});

// Example 2 of the pack, by hand. A: 120 of 4,000 (3.0 percent); B: 144
// of 4,000 (3.6 percent). Difference 0.006.
//   unpooled se = sqrt(0.03 x 0.97 / 4000 + 0.036 x 0.964 / 4000)
//              = sqrt(7.275e-6 + 8.676e-6) = sqrt(1.5951e-5) = 0.003994
//   interval = 0.006 +/- 1.96 x 0.003994 = -0.00183 to +0.01383
//   pooled rate 264 / 8000 = 0.033; se = sqrt(0.033 x 0.967 x
//   (2 / 4000)) = sqrt(1.59555e-5) = 0.0039944; z = 0.006 / 0.0039944
//   = 1.502; two-sided p = 2 x (1 - 0.93319) = 0.1336 (pack: 0.13)
describe("significance", () => {
  const A = { n: 4000, events: 120 };
  const B = { n: 4000, events: 144 };
  it("matches the pack's second example", () => {
    const r = marketingSignificance({ a: A, b: B });
    if (!r.ok) throw new Error(r.message);
    expect(r.difference).toBeCloseTo(0.006, 10);
    expect(r.z).toBeCloseTo(1.502, 3);
    expect(r.p).toBeCloseTo(0.133, 2);
    expect(r.interval[0]).toBeCloseTo(-0.00183, 4);
    expect(r.interval[1]).toBeCloseTo(0.01383, 4);
    expect(r.relativeLift).toBeCloseTo(0.2, 10);
    expect(r.significant).toBe(false);
    expect(r.reading).toMatch(/no clear winner/);
  });
  it("finds a clear difference", () => {
    // 200 of 4,000 against 120 of 4,000: pooled 0.04, se = sqrt(0.04 x
    // 0.96 x 0.0005) = 0.004382; z = 0.02 / 0.004382 = 4.564
    const r = marketingSignificance({ a: A, b: { n: 4000, events: 200 } });
    if (!r.ok) throw new Error(r.message);
    expect(r.z).toBeCloseTo(4.564, 2);
    expect(r.p).toBeLessThan(0.001);
    expect(r.significant).toBe(true);
  });
  it("is symmetric: swapping the groups flips z, not p", () => {
    const x = marketingSignificance({ a: A, b: B });
    const y = marketingSignificance({ a: B, b: A });
    if (x.ok && y.ok) {
      expect(y.z).toBeCloseTo(-x.z, 10);
      expect(y.p).toBeCloseTo(x.p, 10);
    } else throw new Error("refused");
  });
  it("refuses under ten events or non-events in a group", () => {
    expect(marketingSignificance({ a: { n: 100, events: 9 },
      b: B })).toMatchObject({ ok: false, code: "too-few-events" });
    expect(marketingSignificance({ a: { n: 100, events: 95 },
      b: { n: 100, events: 50 } })).toMatchObject({ ok: false,
      code: "too-few-events" });
  });
  it("refuses events above the group and bad figures", () => {
    expect(marketingSignificance({ a: { n: 10, events: 11 }, b: B }).ok)
      .toBe(false);
    expect(marketingSignificance({ a: { n: 0, events: 0 }, b: B }).ok)
      .toBe(false);
    expect(marketingSignificance({ a: A }).ok).toBe(false);
  });
});
