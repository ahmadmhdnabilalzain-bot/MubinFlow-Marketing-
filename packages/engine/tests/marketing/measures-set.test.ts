import { describe, expect, it } from "vitest";
import { marketingMeasuresOf } from "../../src/marketing/measures-set";

const SPAN = { since: "2026-11-09", until: "2026-12-06" };
const day = (d: string) => `${d}T09:00:00.000Z`;

describe("measures of one handle over a span", () => {
  const accounts = [{ readAt: day("2026-11-09"), followers: 1000 },
    { readAt: day("2026-12-06"), followers: 1280 }];
  const posts = [
    { id: "a", kind: "reel", likes: 80, comments: 20, views: 4000,
      readAt: day("2026-12-06") },
    { id: "b", kind: "image", comments: 4, readAt: day("2026-12-06") },
    { id: "a", kind: "reel", likes: 10, comments: 2,
      readAt: day("2026-11-20") },
  ];
  const m = marketingMeasuresOf(SPAN, accounts, posts);
  it("counts a post once, by its latest reading", () => {
    expect(m.posts).toBe(2);
    expect(m.span.days).toBe(28);
    expect(m.postsPerWeek.value).toBe(0.5);
  });
  it("leaves out a post whose likes are hidden and counts it", () => {
    expect(m.engagement.count).toBe(1);
    expect(m.engagement.median).toBeCloseTo(100 / 1280);
    expect(m.engagement.fewerThanFive).toBe(true);
    expect(m.notUsed.map((u) => u.what)).toContain("engagement (1 posts)");
  });
  it("gives growth a week from the first and last readings", () => {
    expect(m.growthPerWeek.value).toBeCloseTo(280 / 27 * 7);
    expect(m.followers).toBe(1280);
  });
  it("is not known without a followers figure", () => {
    const x = marketingMeasuresOf(SPAN, [{ readAt: day("2026-12-06") }],
      posts);
    expect(x.engagement.median).toBeNull();
    expect(x.growthPerWeek.value).toBeNull();
  });
  it("says so when no account reading was stored", () => {
    const x = marketingMeasuresOf(SPAN, [], posts);
    expect(x.growthPerWeek.why).toMatch(/no account reading/);
    expect(x.followers).toBeNull();
  });
});
