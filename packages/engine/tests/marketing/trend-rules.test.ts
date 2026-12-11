import { describe, expect, it } from "vitest";
import { trendCall, trendListRule, trendPostsRule, trendSearchRule,
  trendStrengthRule } from "../../src/marketing";

const NOW = "2026-12-10T00:00:00Z";
const day = (n: number) => new Date(Date.parse(NOW) - n * 86_400_000)
  .toISOString();
const series = (early: number, last: number[]) =>
  [...Array(28).fill(early), ...last];

describe("search rule", () => {
  it("is met at 2.0 with three days above (the Rimal example)", () => {
    const r = trendSearchRule(series(11, [30, 30, 30, 30, 30, 8, 8]));
    expect(r.state).toBe("met");
    expect(r.figures.ratio).toBeGreaterThanOrEqual(2);
  });
  it("is missed at 1.6 and never rounded up", () => {
    const r = trendSearchRule(series(10, [16, 16, 16, 16, 16, 16, 16]));
    expect(r.state).toBe("missed");
    expect(r.note).toMatch(/ratio 1.6, 0.4 short of 2.0/);
  });
  it("is missed when the ratio holds on one spike day only", () => {
    const r = trendSearchRule(series(10, [10, 10, 10, 10, 10, 10, 120]));
    expect(r.state).toBe("missed");
    expect(r.figures.daysAbove).toBe(1);
  });
  it("is a gap with a short series or an earlier mean of 0", () => {
    expect(trendSearchRule([1, 2]).state).toBe("gap");
    expect(trendSearchRule(series(0, [12, 12, 12, 12, 12, 12, 12])).state)
      .toBe("gap");
    expect(trendSearchRule([...Array(34).fill(5), NaN]).state)
      .toBe("gap");
  });
});

describe("posts rule", () => {
  const p = (n: number, creator: string) => ({ at: day(n), creator });
  it("is met: 3 creators in 14 days, none earlier", () => {
    const r = trendPostsRule([p(1, "a"), p(3, "b"), p(5, "c")], NOW);
    expect(r.state).toBe("met");
  });
  it("is missed with 2 creators or 2 earlier posts", () => {
    expect(trendPostsRule([p(1, "a"), p(3, "b")], NOW).state)
      .toBe("missed");
    const r = trendPostsRule([p(1, "a"), p(3, "b"), p(5, "c"),
      p(20, "d"), p(25, "e")], NOW);
    expect(r.state).toBe("missed");
    expect(r.figures.earlierPosts).toBe(2);
  });
  it("leaves the client out", () => {
    const r = trendPostsRule([p(1, "me"), p(3, "b"), p(5, "c")], NOW,
      ["me"]);
    expect(r.state).toBe("missed");
  });
});

describe("list and strength rules", () => {
  it("list: up 10 places or new", () => {
    expect(trendListRule(5, 15, 50).state).toBe("met");
    expect(trendListRule(5, 14, 50).state).toBe("missed");
    expect(trendListRule(5, null, 50).note).toBe("met: new on the list");
    expect(trendListRule(null, 5, 50).state).toBe("missed");
  });
  it("strength: 1.5 times, and a gap under five posts", () => {
    expect(trendStrengthRule([3, 4, 5, 6, 7], [2, 2, 2]).state)
      .toBe("met");
    expect(trendStrengthRule([2, 2, 2, 2, 2], [2, 2, 2]).state)
      .toBe("missed");
    expect(trendStrengthRule([9, 9], [1]).state).toBe("gap");
  });
});

describe("the call", () => {
  const search = trendSearchRule(series(11, [30, 30, 30, 30, 30, 8, 8]));
  const posts = trendPostsRule([{ at: day(1), creator: "a" },
    { at: day(3), creator: "b" }, { at: day(5), creator: "c" }], NOW);
  const strength = trendStrengthRule([3, 4, 5, 6, 7], [2, 2, 2]);
  it("rising needs two kinds of source", () => {
    const c = trendCall({ rules: [search, posts] });
    expect(c.call).toBe("rising");
    expect(c.kindsMet).toEqual(["search", "posts"]);
    expect(c.thin).toBe(true);
  });
  it("posts and strength are one kind: a sign only", () => {
    const c = trendCall({ rules: [posts, strength, search.state === "met"
      ? { ...search, state: "missed" } : search] });
    expect(c.call).toBe("sign");
    expect(c.kindsMet).toEqual(["posts"]);
    expect(c.say).toMatch(/needs: search rule/);
  });
  it("a gap is neither met nor zero", () => {
    const c = trendCall({ rules: [trendSearchRule([1]), posts] });
    expect(c.call).toBe("sign");
    expect(c.gaps).toEqual(["search"]);
  });
  it("seasonal goes to the calendar; a regime change blocks rising", () => {
    expect(trendCall({ rules: [search, posts], seasonal: true }).call)
      .toBe("calendar");
    expect(trendCall({ rules: [search, posts], regimeChange: true }).call)
      .toBe("sign");
    expect(trendCall({ rules: [] }).call).toBe("none");
  });
});
