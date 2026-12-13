import { describe, expect, it } from "vitest";
import { marketingArabicGround } from "../../src/marketing/arabic-ground";

describe("Arabic content, on one of two grounds (4bm)", () => {
  it("is not allowed with neither ground", () => {
    expect(marketingArabicGround({})).toMatchObject({ allowed: false,
      ground: "none" });
    expect(marketingArabicGround({ considerArabic: false })).toMatchObject(
      { allowed: false });
  });
  it("is allowed when the box is ticked, and says so", () => {
    const a = marketingArabicGround({ considerArabic: true });
    expect(a).toMatchObject({ allowed: true, ground: "ticked" });
    expect(a.evidence).toMatch(/ticked/);
  });
  it("is allowed when the client's own posts are in Arabic", () => {
    const a = marketingArabicGround({ observedArabic: { posts: 4,
      ofPosts: 24, at: "2026-12-01" } });
    expect(a).toMatchObject({ allowed: true, ground: "observed-posts" });
    expect(a.evidence).toMatch(/4 of 24 posts/);
  });
  it("is not allowed when the posts read hold none in Arabic", () => {
    const a = marketingArabicGround({ observedArabic: { posts: 0,
      ofPosts: 24 } });
    expect(a.allowed).toBe(false);
    expect(a.evidence).toMatch(/none of 24 posts/);
  });
  it("prefers what the accounts show over the box", () => {
    expect(marketingArabicGround({ considerArabic: true, observedArabic: {
      posts: 2, ofPosts: 10 } }).ground).toBe("observed-posts");
  });
  it("gives no ground for a record it cannot read", () => {
    expect(marketingArabicGround({ observedArabic: { posts: -1,
      ofPosts: 3 } } as never)).toMatchObject({ allowed: false });
  });
  it("takes no ground from the site's pages or the client's languages", () => {
    expect(marketingArabicGround({ languages: ["ar", "en"],
      sitePages: ["ar"] } as never).allowed).toBe(false);
  });
});
