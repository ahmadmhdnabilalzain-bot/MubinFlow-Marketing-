// LinkedIn company, X, YouTube channel and Snapchat reads through the
// same provider (LEDGER 5dq). Answers follow the vendor's documented
// shapes; nothing is called.
import { describe, expect, it } from "vitest";
import { CREDIT_MICROS } from "../src";
import { ep, rig } from "./kit";

const since = "2026-11-01T00:00:00Z";
const one = { success: true, credits_charged: 1 };
const q = (platform: any, handle = "dune") => ({ platform, handle });

describe("accounts of the other platforms", () => {
  it("reads a LinkedIn company; no follower count is invented",
    async () => {
      const r = await rig({ routes: [ep("/v1/linkedin/company",
        { ...one, name: "Dune Bakery", employeeCount: 12 })] });
      const a: any = await r.provider.account("c", q("linkedin"));
      expect(a.account).toMatchObject({ nameData: "Dune Bakery",
        address: "https://www.linkedin.com/company/dune" });
      expect(a.account.followers).toBeUndefined();
      expect(a.account.notRead.map((n: any) => n.what))
        .toContain("followers");
      expect(r.seen[0]!.url).toContain("url=");
    });
  it("reads an X profile", async () => {
    const r = await rig({ routes: [ep("/v1/twitter/profile", { ...one,
      is_blue_verified: false, legacy: { name: "Dune", followers_count: 9,
        friends_count: 2, statuses_count: 40 } })] });
    const a: any = await r.provider.account("c", q("x"));
    expect(a.account).toMatchObject({ followers: 9, following: 2,
      postCount: 40, verified: false, address: "https://x.com/dune" });
  });
  it("reads a YouTube channel", async () => {
    const r = await rig({ routes: [ep("/v1/youtube/channel", { ...one,
      name: "Dune", subscriberCount: 2750000,
      videoCountText: "9,221 videos" })] });
    const a: any = await r.provider.account("c", q("youtube"));
    expect(a.account).toMatchObject({ followers: 2750000,
      postCount: 9221, address: "https://www.youtube.com/@dune" });
  });
  it("reads a Snapchat profile and counts what it cost", async () => {
    const r = await rig({ routes: [ep("/v1/snapchat/profile", { ...one,
      userProfile: { title: "Dune", subscriberCount: "1455" } })] });
    const a: any = await r.provider.account("c", q("snapchat"));
    expect(a.account).toMatchObject({ nameData: "Dune", followers: 1455 });
    expect(a.micros).toBe(CREDIT_MICROS);
  });
});

describe("posts of the other platforms", () => {
  it("LinkedIn: the company's posts, with words and day", async () => {
    const r = await rig({ routes: [ep("/v1/linkedin/company/posts",
      { ...one, posts: [{ id: "77", text: "New oven",
        url: "https://www.linkedin.com/posts/dune-77",
        datePublished: "2026-11-20T10:00:00.000Z" }] })] });
    const a: any = await r.provider.posts("c",
      { ...q("linkedin"), since, max: 10 });
    expect(a.posts).toHaveLength(1);
    expect(a.posts[0]).toMatchObject({ id: "77", captionData: "New oven" });
  });
  it("X: tweets with their counts", async () => {
    const r = await rig({ routes: [ep("/v1/twitter/user-tweets",
      { ...one, tweets: [{ rest_id: "9", views: { count: "50" },
        url: "https://x.com/dune/status/9",
        legacy: { created_at: "Fri Nov 20 10:00:00 +0000 2026",
          full_text: "Bread", favorite_count: 3, reply_count: 1,
          retweet_count: 0 } }] })] });
    const a: any = await r.provider.posts("c",
      { ...q("x"), since, max: 10 });
    expect(a.posts[0]).toMatchObject({ likes: 3, comments: 1, shares: 0,
      views: 50, captionData: "Bread" });
    expect(a.complete).toBe(false);
    expect(a.notRead[0].why).toContain("most popular");
  });
  it("YouTube: the channel's videos", async () => {
    const r = await rig({ routes: [ep("/v1/youtube/channel-videos",
      { ...one, videos: [{ id: "abc", title: "Baking",
        url: "https://www.youtube.com/watch?v=abc",
        publishedTime: "2026-11-20T10:00:00.000Z", viewCountInt: 7,
        lengthSeconds: 60 }] })] });
    const a: any = await r.provider.posts("c",
      { ...q("youtube"), since, max: 10 });
    expect(a.posts[0]).toMatchObject({ views: 7, seconds: 60,
      kind: "video" });
  });
  it("Snapchat: no posts are offered", async () => {
    const r = await rig();
    expect(await r.provider.posts("c",
      { ...q("snapchat"), since, max: 5 }))
      .toMatchObject({ ok: false, code: "not-offered" });
    expect(r.seen).toHaveLength(0);
  });
});

describe("a private account", () => {
  it.each([
    ["instagram", "/v1/instagram/profile",
      { data: { user: { full_name: "A", is_private: true } } }],
    ["tiktok", "/v1/tiktok/profile",
      { user: { nickname: "A", privateAccount: true } }],
    ["x", "/v1/twitter/profile",
      { legacy: { name: "A", protected: true } }],
  ])("%s gives nothing and is named", async (platform, path, body) => {
    const r = await rig({ routes: [ep(path, { ...one, ...body }),
      ep("/v1/instagram/profile/post-count", one)] });
    const a: any = await r.provider.account("c", q(platform));
    expect(a.ok).toBe(false);
    expect(a.message).toContain("private account");
    expect(a.micros).toBeGreaterThan(0);
    expect(JSON.stringify(a)).not.toContain("\"A\"");
  });
});
