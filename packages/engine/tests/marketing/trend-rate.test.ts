import { describe, expect, it } from "vitest";
import { trendRate } from "../../src/marketing";
import type { TrendPostIn } from "../../src/marketing";

const NOW = "2026-12-10T00:00:00Z";
const day = (n: number) => new Date(Date.parse(NOW) - n * 86_400_000
  + 3_600_000).toISOString();
const post = (n: number, creator: string, id?: string): TrendPostIn =>
  ({ at: day(n), creator, ...(id ? { id } : {}) });
const rate = (posts: TrendPostIn[], extra = {}) => {
  const r = trendRate({ posts, now: NOW, ...extra });
  if (!r.ok) throw new Error(r.message);
  return r;
};

describe("rate of rise", () => {
  it("gives the ratio with counts and the span", () => {
    // 9 posts this week over 3 the week before is 3.0 (the skill's own
    // worked example).
    const cur = Array.from({ length: 9 }, (_, i) =>
      post(i % 6 + 1, `c${i % 4}`));
    const pri = [post(8, "a"), post(9, "b"), post(10, "c")];
    const r = rate([...cur, ...pri]);
    expect(r.ratio).toBe(3);
    expect(r.current).toMatchObject({ posts: 9, creators: 4 });
    expect(r.prior).toMatchObject({ posts: 3, creators: 3 });
    expect(r.windowDays).toBe(7);
    expect(r.current.to).toBe("2026-12-10T00:00:00.000Z");
    expect(r.prior.from).toBe("2026-11-26T00:00:00.000Z");
    expect(r.sameWeekdays).toBe(true);
    expect(r.enough).toBe(true);
  });
  it("gives no rate from too little", () => {
    const r = rate([post(1, "a"), post(2, "a"), post(9, "b")]);
    expect(r.enough).toBe(false);
    expect(r.ratio).toBeNull();
    expect(r.why).toMatch(/not enough to say: 3 posts from 1 creators/);
  });
  it("says new from nothing, with no ratio", () => {
    const r = rate([post(1, "a"), post(2, "b"), post(3, "c"),
      post(4, "d"), post(5, "e")]);
    expect(r.fromNothing).toBe(true);
    expect(r.ratio).toBeNull();
    expect(r.why).toMatch(/new from nothing/);
  });
  it("drops repeats, bad times, the client and the future", () => {
    const r = rate([post(1, "a", "1"), post(1, "a", "1"),
      { at: "never", creator: "b" }, post(2, "me"),
      { at: "2026-12-11T00:00:00Z", creator: "z" }, post(3, "c")],
    { clientCreators: ["me"] });
    expect(r.current.posts).toBe(2);
    expect(r.skipped).toBe(4);
  });
  it("flags a window that is not whole weeks", () => {
    expect(rate([], { windowDays: 10 }).sameWeekdays).toBe(false);
  });
  it("refuses a bad time or window", () => {
    expect(trendRate({ posts: [], now: "x" })).toMatchObject(
      { ok: false, code: "invalid-request" });
    expect(trendRate({ posts: [], now: NOW, windowDays: 0 }).ok)
      .toBe(false);
  });
});
