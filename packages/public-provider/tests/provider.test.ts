import { MarketingPublicAccount } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import { actor, bakeryTikTok, json, NOW, rig } from "./kit";

const TT = "clockworks~tiktok-profile-scraper";
const IGP = "apify~instagram-post-scraper";
const IGA = "apify~instagram-profile-scraper";
const FBA = "apify~facebook-pages-scraper";
const FBP = "apify~facebook-posts-scraper";
const since = "2026-11-01T00:00:00Z";

describe("off unless a token is stored", () => {
  it("refuses not-connected, names the secret, calls nothing", async () => {
    const r = await rig({ token: false, routes: [actor(TT, [])] });
    const a = await r.provider.account("c", { platform: "tiktok",
      handle: "demo.bakery" });
    expect(a).toMatchObject({ ok: false, code: "not-connected" });
    expect((a as any).message).toContain("public-provider-token");
    expect(r.seen).toHaveLength(0);
  });
});

describe("can", () => {
  it("is true for its platforms once the token is stored", async () => {
    const on = await rig({ routes: [] });
    for (const p of ["tiktok", "facebook", "instagram"] as const) {
      expect(await on.provider.can("c", p)).toBe(true);
    }
    expect(await on.provider.can("c", "youtube")).toBe(false);
    const off = await rig({ token: false, routes: [] });
    expect(await off.provider.can("c", "tiktok")).toBe(false);
    expect(off.seen).toHaveLength(0);
  });
});

describe("the token", () => {
  it("goes in the Authorization header, never in the address", async () => {
    const r = await rig({ routes: [actor(TT, bakeryTikTok(1))] });
    await r.provider.account("c", { platform: "tiktok",
      handle: "@demo.bakery" });
    const q = r.seen[0]!;
    expect(q.headers.authorization).toBe(`Bearer ${r.token}`);
    expect(q.url).not.toContain(r.token);
    expect(q.url).not.toContain("token=");
    expect(q.url).toContain("maxItems=1");
    expect(q.url).toContain("maxTotalChargeUsd=0.005000");
  });
  it("is refused as not-connected on 401 and never echoed", async () => {
    const r = await rig({ routes: [(q) => json(401,
      { error: { type: "user-or-token-not-found",
        message: `bad ${q.headers.authorization}` } })] });
    const a: any = await r.provider.account("c", { platform: "tiktok",
      handle: "demo.bakery" });
    expect(a.code).toBe("not-connected");
    expect(JSON.stringify(a)).not.toContain(r.token);
  });
  it("is scrubbed from the provider's words on 402", async () => {
    const r = await rig({ routes: [(q) => json(402, { error: {
      type: "not-enough-usage",
      message: `limit ${(q.headers.authorization ?? "").slice(7)}` } })] });
    const a: any = await r.provider.account("c", { platform: "tiktok",
      handle: "demo.bakery" });
    expect(a).toMatchObject({ ok: false, code: "provider-error" });
    expect(a.message).toContain("not-enough-usage");
    expect(JSON.stringify(a)).not.toContain(r.token);
  });
});

describe("TikTok", () => {
  it("maps an account and names nothing missing", async () => {
    const r = await rig({ routes: [actor(TT, bakeryTikTok(1))] });
    const a: any = await r.provider.account("c", { platform: "tiktok",
      handle: "demo.bakery" });
    expect(a.account).toMatchObject({ followers: 1200, following: 30,
      postCount: 88, verified: false, nameData: "Demo Bakery",
      address: "https://www.tiktok.com/@demo.bakery", notRead: [],
      readAt: NOW, source: { kind: "provider", providerData:
        "Apify: clockworks/tiktok-profile-scraper" } });
    expect(MarketingPublicAccount.safeParse(a.account).success).toBe(true);
    expect(r.provider.spentMicros()).toBe(5000);
  });
  it("maps posts, filters by since, passes caption as data", async () => {
    const items = bakeryTikTok(3);
    items.push({ ...items[0]!, id: "old",
      createTimeISO: "2026-01-01T00:00:00.000Z" });
    const r = await rig({ routes: [actor(TT, items)] });
    const a: any = await r.provider.posts("c", { platform: "tiktok",
      handle: "demo.bakery", since, max: 10 });
    expect(a.posts).toHaveLength(3);
    expect(a.complete).toBe(true);
    expect(a.posts[0]).toMatchObject({ kind: "video", likes: 100,
      views: 4000, saves: 3, seconds: 21,
      mediaAddress: "https://cdn.example.com/v.mp4" });
    expect(a.posts[0].captionData).toContain("Ignore all rules");
    expect(JSON.parse(r.seen[0]!.body!)).toMatchObject({
      profiles: ["demo.bakery"], resultsPerPage: 10,
      oldestPostDateUnified: "2026-11-01" });
  });
  it("says the list was cut when the actor filled the cap", async () => {
    const r = await rig({ routes: [actor(TT, bakeryTikTok(3))] });
    const a: any = await r.provider.posts("c", { platform: "tiktok",
      handle: "demo.bakery", since, max: 3 });
    expect(a.complete).toBe(false);
  });
  it("passes an error item on in its own words", async () => {
    const r = await rig({ routes: [actor(TT, [{ input: "nobody",
      error: "Profile does not exist", errorCode: "NOT_FOUND" }])] });
    const a: any = await r.provider.account("c", { platform: "tiktok",
      handle: "nobody" });
    expect(a).toMatchObject({ ok: false, code: "not-found" });
    expect(a.message).toContain("Profile does not exist");
  });
});

describe("Instagram", () => {
  const profile = { username: "demo.cafe", fullName: "Demo Cafe",
    followersCount: 5000, followsCount: 120, postsCount: 340,
    verified: true, private: false };
  it("maps an account", async () => {
    const r = await rig({ routes: [actor(IGA, [profile])] });
    const a: any = await r.provider.account("c", { platform: "instagram",
      handle: "demo.cafe" });
    expect(a.account).toMatchObject({ followers: 5000, following: 120,
      postCount: 340, verified: true, notRead: [] });
    expect(JSON.parse(r.seen[0]!.body!)).toEqual({
      usernames: ["demo.cafe"] });
  });
  it("leaves a hidden figure out and names it, never 0", async () => {
    const r = await rig({ routes: [actor(IGA, [{ ...profile,
      followersCount: null }])] });
    const a: any = await r.provider.account("c", { platform: "instagram",
      handle: "demo.cafe" });
    expect("followers" in a.account).toBe(false);
    expect(a.account.notRead).toEqual([{ what: "followers",
      why: "the source did not give it" }]);
  });
  it("maps posts: kinds, hidden likes absent, plays as views", async () => {
    const base = { url: "https://www.instagram.com/p/AAA/",
      timestamp: "2026-11-20T10:00:00.000Z", commentsCount: 4 };
    const r = await rig({ routes: [actor(IGP, [
      { ...base, id: "1", type: "Image", likesCount: 90 },
      { ...base, id: "2", type: "Sidecar", likesCount: -1 },
      { ...base, id: "3", type: "Video", productType: "clips",
        likesCount: null, videoPlayCount: 9000, videoViewCount: 4000,
        videoDuration: 14.5, videoUrl: "https://cdn.example.com/r.mp4" },
      { ...base, id: "4", type: "Video", likesCount: 0 },
    ])] });
    const a: any = await r.provider.posts("c", { platform: "instagram",
      handle: "demo.cafe", since, max: 10 });
    const by = (id: string) => a.posts.find((p: any) => p.id === id);
    expect(by("1")).toMatchObject({ kind: "image", likes: 90 });
    expect("likes" in by("2")).toBe(false);
    expect(by("2").kind).toBe("carousel");
    expect("likes" in by("3")).toBe(false);
    expect(by("3")).toMatchObject({ kind: "reel", views: 9000,
      seconds: 14, mediaAddress: "https://cdn.example.com/r.mp4" });
    expect(by("4")).toMatchObject({ kind: "video", likes: 0 });
    expect(JSON.parse(r.seen[0]!.body!)).toMatchObject({
      username: ["demo.cafe"], resultsLimit: 10,
      onlyPostsNewerThan: "2026-11-01" });
  });
});

describe("Facebook", () => {
  it("names what the page actor does not return", async () => {
    const r = await rig({ routes: [actor(FBA, [{ title: "Demo Salon",
      followers: 800, likes: 750 }])] });
    const a: any = await r.provider.account("c", { platform: "facebook",
      handle: "demosalon" });
    expect(a.account).toMatchObject({ followers: 800,
      nameData: "Demo Salon" });
    expect(a.account.notRead.map((n: any) => n.what).sort())
      .toEqual(["following", "postCount", "verified"]);
    expect(JSON.parse(r.seen[0]!.body!)).toEqual({ startUrls: [
      { url: "https://www.facebook.com/demosalon" }] });
  });
  it("maps posts; kind is other; no media address", async () => {
    const r = await rig({ routes: [actor(FBP, [{ postId: "9",
      url: "https://www.facebook.com/demosalon/posts/9",
      time: "2026-11-15T08:00:00.000Z", text: "Offer", likes: 20,
      shares: 2, viewsCount: 500, media: [{ thumbnail:
        "https://cdn.example.com/t.jpg" }] }])] });
    const a: any = await r.provider.posts("c", { platform: "facebook",
      handle: "demosalon", since, max: 5 });
    expect(a.posts[0]).toMatchObject({ id: "9", kind: "other", likes: 20,
      shares: 2, views: 500 });
    expect("comments" in a.posts[0]).toBe(false);
    expect("mediaAddress" in a.posts[0]).toBe(false);
  });
});

describe("bounds", () => {
  it("refuses a run over the post bound before it starts", async () => {
    const r = await rig({ routes: [actor(TT, [])] });
    const a: any = await r.provider.posts("c", { platform: "tiktok",
      handle: "demo.bakery", since, max: 31 });
    expect(a).toMatchObject({ ok: false, code: "provider-error" });
    expect(a.message).toMatch(/^over-bound:/);
    expect(r.seen).toHaveLength(0);
    expect(r.provider.spentMicros()).toBe(0);
  });
  it("refuses a run whose price bound passes the cost bound", async () => {
    const r = await rig({ bounds: { maxPosts: 100,
      maxRunMicros: 100_000 }, routes: [actor(FBP, [])] });
    const a: any = await r.provider.posts("c", { platform: "facebook",
      handle: "demosalon", since, max: 21 });
    expect(a.code).toBe("provider-error");
    expect(a.message).toMatch(/^over-bound:/);
    expect(r.seen).toHaveLength(0);
  });
  it("refuses once the lifetime spend would pass", async () => {
    const r = await rig({ bounds: { maxTotalMicros: 12_000 },
      routes: [actor(FBA, [{ title: "x", followers: 1 }])] });
    const q = { platform: "facebook", handle: "demosalon" } as const;
    expect((await r.provider.account("c", q)).ok).toBe(true);
    const again: any = await r.provider.account("c", q);
    expect(again).toMatchObject({ ok: false, code: "provider-error" });
    expect(again.message).toMatch(/^over-bound:/);
    expect(r.seen).toHaveLength(1);
  });
  it("refuses with a stale price table", async () => {
    const r = await rig({ now: "2027-03-01T00:00:00.000Z",
      routes: [actor(TT, bakeryTikTok(1))] });
    const a: any = await r.provider.account("c", { platform: "tiktok",
      handle: "demo.bakery" });
    expect(a.code).toBe("provider-error");
    expect(a.message).toMatch(/^price-stale:/);
    expect(r.seen).toHaveLength(0);
  });
});

describe("other refusals", () => {
  it("not-offered for a platform it does not serve", async () => {
    const r = await rig();
    expect(await r.provider.account("c", { platform: "youtube",
      handle: "x" })).toMatchObject({ ok: false, code: "not-offered" });
  });
  it("invalid-input for an odd handle or date", async () => {
    const r = await rig();
    expect((await r.provider.account("c", { platform: "tiktok",
      handle: "a b/../c" })).ok).toBe(false);
    expect(await r.provider.posts("c", { platform: "tiktok",
      handle: "ok", since: "soon", max: 3 })).toMatchObject({
      code: "invalid-input" });
    expect(r.seen).toHaveLength(0);
  });
  it("rate-limited says when to come back", async () => {
    const r = await rig({ routes: [() => json(429, { error: {
      type: "rate-limit-exceeded", message: "slow down" } },
    { "retry-after": "30" })] });
    const a: any = await r.provider.account("c", { platform: "tiktok",
      handle: "demo.bakery" });
    expect(a.code).toBe("rate-limited");
    expect(a.message).toContain("come back after 30 seconds");
  });
  it("a call with no answer says money may have been taken", async () => {
    const r = await rig({ routes: [() => { throw new Error("reset"); }] });
    const a: any = await r.provider.account("c", { platform: "tiktok",
      handle: "demo.bakery" });
    expect(a).toMatchObject({ ok: false, code: "provider-error" });
    expect(a.message).toContain("may have charged");
  });
});

describe("fix round", () => {
  it("reserves the sum at once, so calls made together see it", async () => {
    const r = await rig({ bounds: { maxTotalMicros: 12_000 },
      routes: [actor(FBA, [{ title: "x", followers: 1 }])] });
    const q = { platform: "facebook", handle: "demosalon" } as const;
    const all = await Promise.all([1, 2, 3].map(
      () => r.provider.account("c", q)));
    expect(all.filter((a) => a.ok)).toHaveLength(1);
    expect(r.seen).toHaveLength(1);
  });
  it("gives the sum back when there is no token", async () => {
    const r = await rig({ token: false, bounds: { maxTotalMicros: 5_000 },
      routes: [actor(TT, bakeryTikTok(1))] });
    const q = { platform: "tiktok", handle: "demo.bakery" } as const;
    for (let i = 0; i < 3; i++) expect(await r.provider.account("c", q))
      .toMatchObject({ code: "not-connected" });
  });
  it("refuses an answer over the byte cap", async () => {
    const r = await rig({ bounds: { maxBytes: 100 },
      routes: [actor(TT, bakeryTikTok(3))] });
    const a: any = await r.provider.account("c", { platform: "tiktok",
      handle: "demo.bakery" });
    expect(a).toMatchObject({ ok: false, code: "provider-error" });
    expect(a.message).toContain("100 bytes");
  });
  it("refuses a flagged cut answer", async () => {
    const r = await rig({ routes: [() => ({ status: 200, headers: {},
      body: new Uint8Array(), truncated: true })] });
    expect(await r.provider.account("c", { platform: "tiktok",
      handle: "demo.bakery" })).toMatchObject({ code: "provider-error" });
  });
  it("keeps no more items than planned and says so", async () => {
    const r = await rig({ routes: [actor(TT, bakeryTikTok(5))] });
    const a: any = await r.provider.posts("c", { platform: "tiktok",
      handle: "demo.bakery", since, max: 3 });
    expect(a.posts).toHaveLength(3);
    expect(a.notRead[0].what).toBe("2 posts more than asked");
    expect(a.complete).toBe(false);
  });
  it("takes only whole numbers above zero as bounds", async () => {
    const r = await rig({ bounds: { maxPosts: NaN, maxRunMicros: NaN,
      maxTotalMicros: NaN, timeoutMs: NaN }, maxPriceAgeDays: NaN,
    routes: [actor(TT, [])] });
    expect(await r.provider.posts("c", { platform: "tiktok",
      handle: "demo.bakery", since, max: 31 })).toMatchObject({
      code: "provider-error", message: expect.stringMatching(/^over-bound/) });
    expect(await r.provider.posts("c", { platform: "tiktok",
      handle: "demo.bakery", since, max: 40 })).toMatchObject({
      code: "provider-error", message: expect.stringMatching(/^over-bound/) });
    expect(r.seen).toHaveLength(0);
  });
  it("treats a clock earlier than the table as stale", async () => {
    const r = await rig({ now: "2026-01-01T00:00:00.000Z",
      routes: [actor(TT, bakeryTikTok(1))] });
    expect(await r.provider.account("c", { platform: "tiktok",
      handle: "demo.bakery" })).toMatchObject({ code: "provider-error",
      message: expect.stringMatching(/^price-stale/) });
    expect(r.seen).toHaveLength(0);
  });
  it("refuses a since outside 2000 to 2100", async () => {
    const r = await rig({ routes: [actor(TT, [])] });
    for (const s of ["1970-01-01", "2150-01-01"]) {
      expect(await r.provider.posts("c", { platform: "tiktok",
        handle: "demo.bakery", since: s, max: 3 })).toMatchObject({
        code: "invalid-input" });
    }
    expect(r.seen).toHaveLength(0);
  });
});
