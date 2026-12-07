import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
  marketingEngagement, marketingEngagementByReach, marketingGap,
  marketingGrowthPerWeek, marketingKindShare, marketingPostsPerWeek,
  marketingSummary, marketingViewsRate,
} from "../../src/marketing/measures";

const n = fc.integer({ min: 0, max: 1_000_000 });
const post = fc.record({ likes: n, comments: n }, { requiredKeys: [] });
const KINDS = ["reel", "image", "carousel", "video"];

describe("engagement", () => {
  it("is interactions over followers, with the count it rests on", () => {
    const m = marketingEngagement({ likes: 90, comments: 10, shares: 5,
      saves: 5 }, 1000);
    expect(m.value).toBeCloseTo(0.11);
    expect(m.count).toBe(4);
  });
  it("leaves shares and saves out when not given, and says so", () => {
    const m = marketingEngagement({ likes: 90, comments: 10 }, 1000);
    expect(m.value).toBeCloseTo(0.1);
    expect(m.unused.map((u) => u.what)).toEqual(["shares", "saves"]);
  });
  it("is not known when likes are hidden, never nought", () => {
    const m = marketingEngagement({ comments: 10 }, 1000);
    expect(m.value).toBeNull();
    expect(m.unused[0]?.what).toBe("likes");
  });
  it("is not known with no followers figure or nought followers", () => {
    for (const f of [undefined, 0, Number.NaN]) {
      const m = marketingEngagement({ likes: 5, comments: 1 }, f);
      expect(m.value).toBeNull();
      expect(m.why).toMatch(/followers/);
    }
  });
  it("never gives NaN or Infinity, whatever is missing", () => {
    fc.assert(fc.property(post, fc.option(n, { nil: undefined }),
      (p, f) => {
        const m = marketingEngagement(p, f);
        expect(m.value === null || Number.isFinite(m.value)).toBe(true);
        if (f === undefined || f === 0) expect(m.value).toBeNull();
      }));
  });
  it("grows with likes and falls with followers", () => {
    fc.assert(fc.property(n, n, fc.integer({ min: 1, max: 1e6 }),
      (a, b, f) => {
        const lo = marketingEngagement({ likes: a, comments: 0 }, f);
        const hi = marketingEngagement({ likes: a + b, comments: 0 }, f);
        const big = marketingEngagement({ likes: a, comments: 0 }, f * 2);
        expect(hi.value as number).toBeGreaterThanOrEqual(lo.value as number);
        expect(big.value as number).toBeLessThanOrEqual(lo.value as number);
      }));
  });
  it("by reach divides by reach only where reach is known", () => {
    const p = { likes: 10, comments: 10 };
    expect(marketingEngagementByReach(p, 200).value).toBeCloseTo(0.1);
    expect(marketingEngagementByReach(p, undefined).value).toBeNull();
    expect(marketingEngagementByReach(p, 0).value).toBeNull();
  });
  it("views of a film over followers", () => {
    expect(marketingViewsRate({ views: 500 }, 1000).value).toBe(0.5);
    expect(marketingViewsRate({}, 1000).value).toBeNull();
    expect(marketingViewsRate({ views: 5 }, undefined).value).toBeNull();
  });
});

describe("a median and a best", () => {
  it("says so beside the median when fewer than five", () => {
    const s = marketingSummary([1, 2, 3, 4]);
    expect(s.fewerThanFive).toBe(true);
    expect(s.note).toMatch(/only 4/);
    expect(marketingSummary([1, 2, 3, 4, 5]).fewerThanFive).toBe(false);
  });
  it("is not known for an empty set", () => {
    const s = marketingSummary([undefined, Number.NaN, null]);
    expect([s.median, s.best, s.count]).toEqual([null, null, 0]);
  });
  it("keeps the median between the smallest and the best", () => {
    fc.assert(fc.property(fc.array(fc.double({ min: -1e6, max: 1e6,
      noNaN: true }), { minLength: 1, maxLength: 40 }), (xs) => {
      const s = marketingSummary(xs);
      expect(s.count).toBe(xs.length);
      expect(s.median as number).toBeGreaterThanOrEqual(Math.min(...xs));
      expect(s.median as number).toBeLessThanOrEqual(s.best as number);
      expect(s.best).toBe(Math.max(...xs));
      expect(s.fewerThanFive).toBe(xs.length < 5);
    }));
  });
  it("does not depend on the order", () => {
    fc.assert(fc.property(fc.array(fc.integer(), { minLength: 1 }),
      (xs) => {
        expect(marketingSummary([...xs].reverse()))
          .toEqual(marketingSummary(xs));
      }));
  });
});

describe("posts a week and the mix", () => {
  it("counts all and by kind over the weeks of the span", () => {
    const posts = [{ kind: "reel" }, { kind: "reel" }, { kind: "image" },
      { kind: "image" }, { kind: "image" }, { kind: "carousel" }];
    const m = marketingPostsPerWeek(posts, 14);
    expect(m.all.value).toBe(3);
    expect(m.byKind["reel"]?.value).toBe(1);
    expect(m.byKind["image"]?.count).toBe(3);
  });
  it("is not known over a span of no days", () => {
    for (const d of [0, -3, Number.NaN]) {
      expect(marketingPostsPerWeek([{ kind: "reel" }], d).all.value)
        .toBeNull();
    }
  });
  it("shares of every kind sum to one", () => {
    fc.assert(fc.property(fc.array(fc.constantFrom(...KINDS),
      { minLength: 1, maxLength: 50 }), (ks) => {
      const s = marketingKindShare(ks.map((kind) => ({ kind })));
      const sum = Object.values(s).reduce((a, m) => a + (m.value ?? 0), 0);
      expect(sum).toBeCloseTo(1);
    }));
  });
});

describe("growth and the gap", () => {
  const at = (d: number) => new Date(Date.UTC(2026, 10, 1 + d)).toISOString();
  it("is followers gained a week between two readings", () => {
    const m = marketingGrowthPerWeek({ at: at(0), followers: 1000 },
      { at: at(14), followers: 1100 });
    expect(m.value).toBeCloseTo(50);
  });
  it("is not known without both figures or on one day", () => {
    expect(marketingGrowthPerWeek({ at: at(0) },
      { at: at(7), followers: 5 }).value).toBeNull();
    expect(marketingGrowthPerWeek({ at: at(0), followers: 1 },
      { at: at(0), followers: 5 }).value).toBeNull();
  });
  it("swapping the readings flips the sign", () => {
    fc.assert(fc.property(n, n, fc.integer({ min: 1, max: 300 }),
      (a, b, d) => {
        const x = marketingGrowthPerWeek({ at: at(0), followers: a },
          { at: at(d), followers: b }).value as number;
        const y = marketingGrowthPerWeek({ at: at(d), followers: b },
          { at: at(2 * d), followers: a }).value as number;
        expect(x + y).toBeCloseTo(0, 6);
      }));
  });
  it("is the client's measure less the leaders' median and best", () => {
    const leaders = marketingSummary([1, 2, 3, 4, 10]);
    const g = marketingGap(2.5, leaders);
    expect(g.toMedian).toBeCloseTo(-0.5);
    expect(g.toBest).toBeCloseTo(-7.5);
    expect(g.leaders).toBe(5);
  });
  it("is not known when either side is not known", () => {
    expect(marketingGap(null, marketingSummary([1, 2])).toMedian).toBeNull();
    expect(marketingGap(1, marketingSummary([])).toBest).toBeNull();
  });
});
