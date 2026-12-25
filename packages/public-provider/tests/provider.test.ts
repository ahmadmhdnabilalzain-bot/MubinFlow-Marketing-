import { MarketingPublicAccount } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import { ENDPOINTS } from "../src/endpoints";
import { bakeryProfile, bakeryVideos, ep, FBP, FBV, IGC, IGP, IGV, json,
  NOW, rig, TTP, TTV } from "./kit";

const since = "2026-11-01T00:00:00Z";
const tt = { platform: "tiktok", handle: "demo.bakery" } as const;
const ig = { platform: "instagram", handle: "demo.cafe" } as const;
const fb = { platform: "facebook", handle: "demosalon" } as const;

describe("off unless a key is stored", () => {
  it("refuses not-connected, names the secret, calls nothing", async () => {
    const r = await rig({ token: false, routes: [ep(TTP, {})] });
    const a = await r.provider.account("c", tt);
    expect(a).toMatchObject({ ok: false, code: "not-connected" });
    expect((a as any).message).toContain("public-provider-token");
    expect(r.seen).toHaveLength(0);
  });
  it("is on for its platforms once the key is stored", async () => {
    const on = await rig();
    for (const p of ["tiktok", "facebook", "instagram"] as const) {
      expect(await on.provider.can("c", p)).toBe(true);
    }
    expect(await on.provider.can("c", "pinterest")).toBe(false);
    expect(await (await rig({ token: false })).provider.can("c", "tiktok"))
      .toBe(false);
  });
});

describe("the key", () => {
  it("goes in the x-api-key header, never in the address", async () => {
    const r = await rig({ routes: [ep(TTP, bakeryProfile)] });
    await r.provider.account("c", { ...tt, handle: "@demo.bakery" });
    const q = r.seen[0]!;
    expect(q.method).toBe("GET");
    expect(q.headers["x-api-key"]).toBe(r.token);
    expect(q.headers.authorization).toBeUndefined();
    expect(q.url).not.toContain(r.token);
    expect(q.url).toBe(
      "https://api.scrapecreators.com/v1/tiktok/profile?handle=demo.bakery");
    expect(q.body).toBeUndefined();
  });
  it("401 is not-connected and the key is never echoed", async () => {
    const r = await rig({ routes: [(q) => json(401,
      { error: `bad ${q.headers["x-api-key"]}` })] });
    const a: any = await r.provider.account("c", tt);
    expect(a.code).toBe("not-connected");
    expect(JSON.stringify(a)).not.toContain(r.token);
    expect(r.provider.spentMicros()).toBe(0);
  });
  it("is scrubbed from the provider's words on 402", async () => {
    const r = await rig({ routes: [(q) => json(402, { message:
      `no credits ${q.headers["x-api-key"]}` })] });
    const a: any = await r.provider.account("c", tt);
    expect(a).toMatchObject({ ok: false, code: "provider-error" });
    expect(a.message).toMatch(/^out-of-credits/);
    expect(JSON.stringify(a)).not.toContain(r.token);
  });
});

describe("cache", () => {
  it("sends the window only when asked, and the live default has none",
    async () => {
      const live = await rig({ routes: [ep(TTP, bakeryProfile)] });
      await live.provider.account("c", tt);
      expect(live.seen[0]!.url).not.toContain("cache_max_age");
      const c = await rig({ cache: "7d", routes: [ep(TTP, bakeryProfile)] });
      await c.provider.account("c", tt);
      expect(c.seen[0]!.url).toContain("cache_max_age=7d");
    });
  it("a cache hit that charged 0 costs 0", async () => {
    const r = await rig({ routes: [ep(TTP,
      { ...bakeryProfile, credits_charged: 0, cached: true })] });
    await r.provider.account("c", tt);
    expect(r.provider.spentMicros()).toBe(0);
  });
});

describe("TikTok", () => {
  it("maps an account and names nothing missing", async () => {
    const r = await rig({ routes: [ep(TTP, bakeryProfile)] });
    const a: any = await r.provider.account("c", tt);
    expect(a.account).toMatchObject({ followers: 1200, following: 30,
      postCount: 88, verified: false, nameData: "Demo Bakery",
      address: "https://www.tiktok.com/@demo.bakery", notRead: [],
      readAt: NOW, source: { kind: "provider", providerData:
        "ScrapeCreators: /v1/tiktok/profile" } });
    expect(MarketingPublicAccount.safeParse(a.account).success).toBe(true);
    expect(r.provider.spentMicros()).toBe(1880);
  });
  it("maps posts, filters by since, passes caption as data", async () => {
    const items = [...bakeryVideos(3), { ...bakeryVideos(1)[0]!,
      aweme_id: "old", create_time: 1_700_000_000 }];
    const r = await rig({ routes: [ep(TTV, { aweme_list: items,
      has_more: false })] });
    const a: any = await r.provider.posts("c", { ...tt, since, max: 10 });
    expect(a.posts).toHaveLength(3);
    expect(a.complete).toBe(true);
    expect(a.posts[0]).toMatchObject({ kind: "video", likes: 100,
      views: 4000, saves: 3 });
    expect(a.posts[0].captionData).toContain("Ignore all rules");
    expect(r.seen[0]!.url).toContain("handle=demo.bakery");
    expect(r.seen[0]!.url).not.toContain("max_cursor");
  });
  it("follows max_cursor until has_more ends the feed", async () => {
    const r = await rig({ routes: [ep(TTV, (q) => new URL(q.url)
      .searchParams.get("max_cursor") === "c1"
      ? { aweme_list: bakeryVideos(2, 2), has_more: false }
      : { aweme_list: bakeryVideos(2), has_more: true, max_cursor: "c1" })] });
    const a: any = await r.provider.posts("c", { ...tt, since, max: 25 });
    expect(a.posts).toHaveLength(4);
    expect(a.complete).toBe(true);
    expect(r.seen).toHaveLength(2);
    expect(r.provider.spentMicros()).toBe(2 * 1880);
  });
  it("stops at the since date and calls the read complete", async () => {
    const r = await rig({ routes: [ep(TTV, { aweme_list: [...bakeryVideos(2),
      { ...bakeryVideos(1)[0]!, aweme_id: "o", create_time: 1_700_000_000 }],
    has_more: true, max_cursor: "next" })] });
    const a: any = await r.provider.posts("c", { ...tt, since, max: 30 });
    expect(a.posts).toHaveLength(2);
    expect(a.complete).toBe(true);
    expect(r.seen).toHaveLength(1);
  });
  it("is partial when the page ceiling or max ends it", async () => {
    const r = await rig({ routes: [ep(TTV, { aweme_list: bakeryVideos(3),
      has_more: true, max_cursor: "n" })] });
    const a: any = await r.provider.posts("c", { ...tt, since, max: 3 });
    expect(a.complete).toBe(false);
  });
  it("drops repeats and stops a looping source", async () => {
    const r = await rig({ routes: [ep(TTV, { aweme_list: bakeryVideos(2),
      has_more: true, max_cursor: "same" })] });
    const a: any = await r.provider.posts("c", { ...tt, since, max: 30 });
    expect(a.posts).toHaveLength(2);
    expect(a.complete).toBe(false);
    expect(r.seen).toHaveLength(2);
  });
  it("cuts what was sent past max and says so", async () => {
    const r = await rig({ routes: [ep(TTV, { aweme_list: bakeryVideos(5),
      has_more: false })] });
    const a: any = await r.provider.posts("c", { ...tt, since, max: 3 });
    expect(a.posts).toHaveLength(3);
    expect(a.notRead[0].what).toBe("2 posts more than asked");
    expect(a.complete).toBe(false);
  });
  it("maps a photo post to carousel", async () => {
    const r = await rig({ routes: [ep(TTV, { aweme_list: [{
      ...bakeryVideos(1)[0]!, image_post_info: {} }], has_more: false })] });
    const a: any = await r.provider.posts("c", { ...tt, since, max: 5 });
    expect(a.posts[0].kind).toBe("carousel");
  });
  it("404 is not-found with the provider's words", async () => {
    const r = await rig({ routes: [ep(TTP, { error: "Profile not found" },
      404)] });
    const a: any = await r.provider.account("c", tt);
    expect(a).toMatchObject({ ok: false, code: "not-found" });
    expect(a.message).toContain("Profile not found");
    expect(r.provider.spentMicros()).toBe(0);
  });
});

describe("Instagram", () => {
  const profile = { success: true, credits_charged: 1, data: { user: {
    full_name: "Demo Cafe", edge_followed_by: { count: 5000 },
    edge_follow: { count: 120 }, is_verified: true,
    edge_owner_to_timeline_media: { count: null } } } };
  it("maps an account and takes the post count from its own call",
    async () => {
      const r = await rig({ routes: [ep(IGP, profile),
        ep(IGC, { success: true, post_count: 340 })] });
      const a: any = await r.provider.account("c", ig);
      expect(a.account).toMatchObject({ followers: 5000, following: 120,
        postCount: 340, verified: true, nameData: "Demo Cafe",
        notRead: [] });
      expect(r.seen.map((x) => new URL(x.url).pathname))
        .toEqual([IGP, IGC]);
      expect(r.provider.spentMicros()).toBe(2 * 1880);
    });
  it("reads verified from an alternative key, never inventing it",
    async () => {
      const mk = (user: object) => rig({ routes: [ep(IGP, { data: {
        user: { full_name: "Demo Cafe", edge_followed_by: { count: 5 },
          edge_follow: { count: 1 }, ...user } } }),
      ep(IGC, { post_count: 3 })] });
      const alt: any = await (await mk({ verified: true })).provider
        .account("c", ig);
      expect(alt.account.verified).toBe(true);
      const none: any = await (await mk({})).provider.account("c", ig);
      expect("verified" in none.account).toBe(false);
      expect(none.account.notRead).toEqual([{ what: "verified",
        why: "the source did not give it" }]);
    });
  it("names the post count when it is only an estimate (422)", async () => {
    const r = await rig({ routes: [ep(IGP, profile),
      ep(IGC, { error: "estimate only" }, 422)] });
    const a: any = await r.provider.account("c", ig);
    expect(a.ok).toBe(true);
    expect("postCount" in a.account).toBe(false);
    expect(a.account.notRead).toEqual([{ what: "postCount",
      why: "the source did not give it" }]);
  });
  it("never reads an estimated count as exact", async () => {
    const r = await rig({ routes: [ep(IGP, profile), ep(IGC,
      { post_count: 12000, is_estimated: true })] });
    const a: any = await r.provider.account("c", ig);
    expect("postCount" in a.account).toBe(false);
  });
  it("leaves a hidden figure out and names it, never 0", async () => {
    const r = await rig({ routes: [ep(IGP, { data: { user: {
      full_name: "Demo Cafe", edge_follow: { count: 120 },
      is_verified: false } } }), ep(IGC, { post_count: 3 })] });
    const a: any = await r.provider.account("c", ig);
    expect("followers" in a.account).toBe(false);
    expect(a.account.notRead).toEqual([{ what: "followers",
      why: "the source did not give it" }]);
  });
  it("a 403 age gate is not-found and says why", async () => {
    const r = await rig({ routes: [ep(IGP, { success: true,
      age_restricted: true, message: "Profile is age restricted" }, 403)] });
    const a: any = await r.provider.account("c", ig);
    expect(a).toMatchObject({ ok: false, code: "not-found" });
    expect(a.message).toContain("age restricted");
  });
  it("a 200 placeholder is not-found and costs its credit", async () => {
    const r = await rig({ routes: [ep(IGP, { success: true,
      errorStatus: 404, credits_charged: 1 })] });
    const a: any = await r.provider.account("c", ig);
    expect(a.code).toBe("not-found");
    expect(r.provider.spentMicros()).toBe(1880);
  });
  it("maps posts: kinds, hidden likes absent, plays as views", async () => {
    const base = { code: "AAA", created_at: "2026-11-20T10:00:00.000Z",
      comment_count: 4, media_type: 1 };
    const r = await rig({ routes: [ep(IGV, { items: [
      { ...base, code: "A1", like_count: 90 },
      { ...base, code: "A2", media_type: 8, like_count: -1 },
      { ...base, code: "A3", media_type: 2, product_type: "clips",
        like_count: null, play_count: 9000, video_duration: 14.5,
        video_versions: [{ url: "https://cdn.example.com/r.mp4" }],
        caption: { text: "Reel" } },
      { ...base, code: "A4", media_type: 2, like_count: 0 }],
    next_max_id: null })] });
    const a: any = await r.provider.posts("c", { ...ig, since, max: 10 });
    const by = (id: string) => a.posts.find((p: any) => p.id === id);
    expect(by("A1")).toMatchObject({ kind: "image", likes: 90,
      address: "https://www.instagram.com/p/A1/" });
    expect("likes" in by("A2")).toBe(false);
    expect(by("A2").kind).toBe("carousel");
    expect("likes" in by("A3")).toBe(false);
    expect(by("A3")).toMatchObject({ kind: "reel", views: 9000,
      seconds: 14, captionData: "Reel", address:
      "https://www.instagram.com/reel/A3/",
      mediaAddress: "https://cdn.example.com/r.mp4" });
    expect(by("A4")).toMatchObject({ kind: "video", likes: 0 });
    expect(a.complete).toBe(true);
  });
  it("pages by next_max_id and plans three pages for 30", async () => {
    const page = (n: number) => ({ items: Array.from({ length: 12 },
      (_, i) => ({ code: `P${n}${i}`, media_type: 1, like_count: 1,
        created_at: `2026-11-${String(28 - n * 2 - (i > 5 ? 1 : 0))
          .padStart(2, "0")}T10:00:00.000Z` })),
    next_max_id: `m${n + 1}` });
    const r = await rig({ routes: [ep(IGV, (q) => page(Number(
      (new URL(q.url).searchParams.get("next_max_id") ?? "m0").slice(1))))] });
    const a: any = await r.provider.posts("c", { ...ig, since, max: 30 });
    expect(r.seen).toHaveLength(3);
    expect(new URL(r.seen[1]!.url).searchParams.get("next_max_id"))
      .toBe("m1");
    expect(a.posts).toHaveLength(30);
    expect(a.complete).toBe(false);
  });
});

describe("Facebook", () => {
  it("names what the page endpoint does not return", async () => {
    const r = await rig({ routes: [ep(FBP, { success: true,
      name: "Demo Salon", followerCount: 800, likeCount: 750 })] });
    const a: any = await r.provider.account("c", fb);
    expect(a.account).toMatchObject({ followers: 800,
      nameData: "Demo Salon" });
    expect(a.account.notRead.map((n: any) => n.what).sort())
      .toEqual(["following", "postCount", "verified"]);
    expect(new URL(r.seen[0]!.url).searchParams.get("url"))
      .toBe("https://www.facebook.com/demosalon");
  });
  it("maps posts three a page; kind other; no views or media", async () => {
    const post = (n: number) => ({ id: `9${n}`, text: "Offer",
      url: `https://www.facebook.com/demosalon/posts/9${n}`,
      reactionCount: 20, commentCount: 2,
      publishTime: `2026-11-${20 - n}T08:00:00.000Z` });
    const r = await rig({ routes: [ep(FBV, (q) => new URL(q.url)
      .searchParams.get("cursor") === "k1"
      ? { posts: [post(3)], cursor: null }
      : { posts: [post(0), post(1), post(2)], cursor: "k1" })] });
    const a: any = await r.provider.posts("c", { ...fb, since, max: 5 });
    expect(a.posts).toHaveLength(4);
    expect(a.complete).toBe(true);
    expect(a.posts[0]).toMatchObject({ id: "90", kind: "other",
      likes: 20, comments: 2 });
    expect("views" in a.posts[0]).toBe(false);
    expect("shares" in a.posts[0]).toBe(false);
    expect(r.seen).toHaveLength(2);
  });
});

describe("bounds", () => {
  it("refuses a run over the post bound before it starts", async () => {
    const r = await rig({ routes: [ep(TTV, {})] });
    const a: any = await r.provider.posts("c", { ...tt, since, max: 31 });
    expect(a).toMatchObject({ ok: false, code: "provider-error" });
    expect(a.message).toMatch(/^over-bound:/);
    expect(r.seen).toHaveLength(0);
    expect(r.provider.spentMicros()).toBe(0);
  });
  it("refuses a run whose pages would pass the cost bound", async () => {
    const r = await rig({ bounds: { maxRunMicros: 5_000 },
      routes: [ep(FBV, {})] });
    const a: any = await r.provider.posts("c", { ...fb, since, max: 12 });
    expect(a.code).toBe("provider-error");
    expect(a.message).toMatch(/^over-bound:/);
    expect(r.seen).toHaveLength(0);
  });
  it("refuses once the lifetime spend would pass", async () => {
    const r = await rig({ bounds: { maxTotalMicros: 3_000 },
      routes: [ep(FBP, { name: "x", followerCount: 1 })] });
    expect((await r.provider.account("c", fb)).ok).toBe(true);
    const again: any = await r.provider.account("c", fb);
    expect(again).toMatchObject({ ok: false, code: "provider-error" });
    expect(again.message).toMatch(/^over-bound:/);
    expect(r.seen).toHaveLength(1);
  });
  it("refuses with a stale price table", async () => {
    const r = await rig({ now: "2027-03-01T00:00:00.000Z",
      routes: [ep(TTP, bakeryProfile)] });
    const a: any = await r.provider.account("c", tt);
    expect(a.code).toBe("provider-error");
    expect(a.message).toMatch(/^price-stale:/);
    expect(r.seen).toHaveLength(0);
  });
  it("treats a clock earlier than the table as stale", async () => {
    const r = await rig({ now: "2026-01-01T00:00:00.000Z",
      routes: [ep(TTP, bakeryProfile)] });
    expect(await r.provider.account("c", tt)).toMatchObject({
      code: "provider-error", message: expect.stringMatching(/^price-stale/) });
    expect(r.seen).toHaveLength(0);
  });
  it("takes only whole numbers above zero as bounds", async () => {
    const r = await rig({ bounds: { maxPosts: NaN, maxRunMicros: NaN,
      maxTotalMicros: NaN, timeoutMs: NaN }, maxPriceAgeDays: NaN,
    routes: [ep(TTV, {})] });
    expect(await r.provider.posts("c", { ...tt, since, max: 31 }))
      .toMatchObject({ code: "provider-error",
        message: expect.stringMatching(/^over-bound/) });
    expect(r.seen).toHaveLength(0);
  });
  it("reserves the sum at once, so calls made together see it",
    async () => {
      const r = await rig({ bounds: { maxTotalMicros: 3_000 },
        routes: [ep(FBP, { name: "x", followerCount: 1 })] });
      const all = await Promise.all([1, 2, 3].map(
        () => r.provider.account("c", fb)));
      expect(all.filter((a) => a.ok)).toHaveLength(1);
      expect(r.seen).toHaveLength(1);
    });
  it("gives the sum back when there is no key", async () => {
    const r = await rig({ token: false, bounds: { maxTotalMicros: 3_000 },
      routes: [ep(FBP, {})] });
    for (let i = 0; i < 3; i++) expect(await r.provider.account("c", fb))
      .toMatchObject({ code: "not-connected" });
    expect(r.provider.spentMicros()).toBe(0);
  });
  it("refuses an answer over the byte cap, and a flagged cut one",
    async () => {
      const r = await rig({ bounds: { maxBytes: 100 },
        routes: [ep(TTV, { aweme_list: bakeryVideos(3) })] });
      const a: any = await r.provider.posts("c", { ...tt, since, max: 3 });
      expect(a).toMatchObject({ ok: false, code: "provider-error" });
      expect(a.message).toContain("100 bytes");
      const c = await rig({ routes: [() => ({ status: 200, headers: {},
        body: new Uint8Array(), truncated: true })] });
      expect(await c.provider.account("c", tt)).toMatchObject({
        code: "provider-error" });
    });
});

describe("other refusals", () => {
  it("not-offered for a platform it does not serve", async () => {
    const r = await rig();
    expect(await r.provider.account("c", { platform: "pinterest",
      handle: "x" })).toMatchObject({ ok: false, code: "not-offered" });
  });
  it("invalid-input for an odd handle or date, nothing sent", async () => {
    const r = await rig();
    expect((await r.provider.account("c", { ...tt, handle: "a b/../c" }))
      .ok).toBe(false);
    for (const s of ["soon", "1970-01-01", "2150-01-01"]) {
      expect(await r.provider.posts("c", { ...tt, since: s, max: 3 }))
        .toMatchObject({ code: "invalid-input" });
    }
    expect(r.seen).toHaveLength(0);
  });
  it("400 is invalid-input", async () => {
    const r = await rig({ routes: [ep(TTP, { error: "bad handle" }, 400)] });
    expect(await r.provider.account("c", tt)).toMatchObject({
      code: "invalid-input" });
  });
  it("rate-limited says when to come back", async () => {
    const r = await rig({ routes: [() => json(429, { message: "slow" },
      { "retry-after": "30" })] });
    const a: any = await r.provider.account("c", tt);
    expect(a.code).toBe("rate-limited");
    expect(a.message).toContain("come back after 30 seconds");
    const n = await rig({ routes: [() => json(429, {})] });
    expect(((await n.provider.account("c", tt)) as any).message)
      .toContain("come back after 90 seconds");
  });
  it("a 500 is provider-error and uncharged", async () => {
    const r = await rig({ routes: [ep(TTP, { error: "down" }, 500)] });
    expect(await r.provider.account("c", tt)).toMatchObject({
      code: "provider-error" });
    expect(r.provider.spentMicros()).toBe(0);
  });
  it("a 200 body that is not JSON or says success false", async () => {
    const a = await rig({ routes: [() => ({ status: 200, headers: {},
      body: new TextEncoder().encode("<html>") })] });
    expect(await a.provider.account("c", tt)).toMatchObject({
      code: "provider-error" });
    const b = await rig({ routes: [ep(TTP, { success: false })] });
    expect(await b.provider.account("c", tt)).toMatchObject({
      code: "provider-error" });
  });
  it("a call with no answer says money may have been taken", async () => {
    const r = await rig({ routes: [() => { throw new Error("reset"); }] });
    const a: any = await r.provider.account("c", tt);
    expect(a).toMatchObject({ ok: false, code: "provider-error" });
    expect(a.message).toContain("may have charged");
    expect(r.provider.spentMicros()).toBe(1880);
  });
  it("keeps the pages read when a later page fails once", async () => {
    let n = 0;
    const r = await rig({ routes: [(q) => new URL(q.url).pathname === TTV
      ? (n++ === 0 ? json(200, { aweme_list: bakeryVideos(2),
        has_more: true, max_cursor: "n" }) : json(500, {})) : undefined] });
    const a: any = await r.provider.posts("c", { ...tt, since, max: 30 });
    expect(a.ok).toBe(true);
    expect(a.posts).toHaveLength(2);
    expect(a.complete).toBe(false);
  });
});

describe("Apify is gone (LEDGER 4bu)", () => {
  it("sends every call to ScrapeCreators, and to no other host",
    async () => {
      const r = await rig({ routes: [ep(TTP, bakeryProfile),
        ep(TTV, { aweme_list: bakeryVideos(2), has_more: false })] });
      await r.provider.account("c", tt);
      await r.provider.posts("c", { ...tt, since, max: 10 });
      expect(r.seen.length).toBeGreaterThan(1);
      for (const q of r.seen) {
        expect(new URL(q.url).host).toBe("api.scrapecreators.com");
        expect(q.url.toLowerCase()).not.toContain("apify");
      }
    });
  it("lists no Apify path in the endpoint table", () => {
    const paths = Object.values(ENDPOINTS).flatMap((t) =>
      [...t.account, ...(t.posts ? [t.posts] : [])]
      .map((e) => e.path));
    expect(paths.length).toBeGreaterThan(3);
    for (const p of paths) {
      expect(p).toMatch(new RegExp("^/v\\d/(tiktok|instagram|facebook|"
        + "linkedin|youtube|twitter|snapchat)/"));
    }
  });
});
