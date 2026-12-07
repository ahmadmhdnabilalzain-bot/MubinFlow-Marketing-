// Public figures through the client's own grant: business discovery.
import { describe, expect, it } from "vitest";
import { MarketingPublicAccount, MarketingPublicPost } from "@payroll/contract";
import { CLIENT, healthy, json, link, on, rig } from "./kit";

const fields = (u: URL) => u.searchParams.get("fields") ?? "";
const rows = (n: number, from = 0) => Array.from({ length: n }, (_, i) => ({
  id: `${9000 + from + i}`, media_type: "VIDEO", media_product_type: "REELS",
  timestamp: new Date(Date.parse("2026-12-05T00:00:00Z")
    - (from + i) * 86_400_000).toISOString(),
  permalink: `https://www.instagram.com/reel/${9000 + from + i}/`,
  like_count: 10 + i, comments_count: 1, view_count: 100 + i,
  caption: "fresh bread",
  media_url: `https://cdn.example/${9000 + from + i}` }));
const routes = () => [...healthy(), on("2001", (u) => {
  const f = fields(u);
  if (f.includes("media.limit")) {
    const after = /after\((\w+)\)/.exec(f)?.[1];
    const n = after ? 2 : 3;
    return json(200, { business_discovery: { media: {
      data: rows(n, after ? 3 : 0),
      paging: { cursors: { after: after ? "z" : "c1" } } },
    id: "9" }, id: "2001" });
  }
  return json(200, { business_discovery: { username: "rivalbakery",
    name: "Rival Bakery", followers_count: 1200, follows_count: 80,
    media_count: 300, id: "9" }, id: "2001" });
})];

describe("public figures through business discovery", () => {
  it("can read only where the client has linked the account", async () => {
    const r = rig(routes());
    expect(await r.publicFigures.can(CLIENT, "instagram")).toBe(false);
    await link(r);
    expect(await r.publicFigures.can(CLIENT, "instagram")).toBe(true);
    expect(await r.publicFigures.can(CLIENT, "tiktok")).toBe(false);
    expect(await r.publicFigures.can("other-client", "instagram"))
      .toBe(false);
  });
  it("gives an account, with what was not given named", async () => {
    const r = rig(routes());
    await link(r);
    const a: any = await r.publicFigures.account(CLIENT,
      { platform: "instagram", handle: "@rivalbakery" });
    expect(a.ok).toBe(true);
    expect(() => MarketingPublicAccount.parse(a.account)).not.toThrow();
    expect(a.account).toMatchObject({ handle: "rivalbakery",
      followers: 1200, following: 80, postCount: 300,
      source: { kind: "instagram-business-discovery" },
      address: "https://www.instagram.com/rivalbakery/" });
    expect(a.account.verified).toBeUndefined();
    expect(a.account.notRead[0].what).toBe("verified");
    const c = r.seen.at(-1)!;
    expect(fields(new URL(c.url))).toBe("business_discovery."
      + "username(rivalbakery){id,username,name,followers_count,"
      + "follows_count,media_count}");
    expect(c.headers.authorization).toBe(`Bearer ${r.token}`);
    expect(c.url).not.toContain(r.token);
  });
  it("gives recent posts, paging on, cut by max", async () => {
    const r = rig(routes());
    await link(r);
    const p: any = await r.publicFigures.posts(CLIENT, { platform:
      "instagram", handle: "rivalbakery", since: "2026-11-01T00:00:00Z",
    max: 4 });
    expect(p.ok).toBe(true);
    expect(p.posts).toHaveLength(4);
    expect(p.complete).toBe(false);
    for (const x of p.posts) {
      expect(() => MarketingPublicPost.parse(x)).not.toThrow();
    }
    expect(p.posts[0]).toMatchObject({ kind: "reel", likes: 10,
      comments: 1, views: 100, captionData: "fresh bread",
      mediaAddress: "https://cdn.example/9000" });
    expect(p.posts[0].shares).toBeUndefined();
    expect(p.notRead[0].what).toBe("shares, saves, length");
  });
  it("is complete when the list ends or passes `since`", async () => {
    const r = rig(routes());
    await link(r);
    const p: any = await r.publicFigures.posts(CLIENT, { platform:
      "instagram", handle: "rivalbakery", since: "2026-12-03T12:00:00Z",
    max: 20 });
    expect(p.posts.map((x: any) => x.id)).toEqual(["9000", "9001"]);
    expect(p.complete).toBe(true);
  });
  it("offers Instagram only, and only with the client's grant",
    async () => {
      const r = rig(routes());
      const none = await r.publicFigures.account(CLIENT,
        { platform: "instagram", handle: "rivalbakery" });
      expect(none).toMatchObject({ ok: false, code: "not-offered" });
      await link(r);
      for (const platform of ["tiktok", "youtube", "facebook"] as const) {
        expect(await r.publicFigures.account(CLIENT,
          { platform, handle: "rivalbakery" }))
          .toMatchObject({ ok: false, code: "not-offered" });
      }
    });
  it("refuses a handle that is not a handle", async () => {
    const r = rig(routes());
    await link(r);
    for (const handle of ["a b", "x){id", "", "a".repeat(31)]) {
      expect(await r.publicFigures.account(CLIENT,
        { platform: "instagram", handle }))
        .toMatchObject({ ok: false, code: "invalid-input" });
    }
  });
  it("a lapsed grant is not offered, saying the link has lapsed",
    async () => {
      const r = rig([...healthy(), on("2001", () => json(400, { error: {
        code: 190, message: "token expired" } }))]);
      await link(r);
      const a: any = await r.publicFigures.account(CLIENT,
        { platform: "instagram", handle: "rival" });
      expect(a).toMatchObject({ ok: false, code: "not-offered" });
      expect(a.message).toMatch(/^the client's own Meta link has lapsed/);
    });
  it("passes Meta's refusal on in its words, under the port's code",
    async () => {
      const r = rig([...healthy(), on("2001", () => json(400, { error: {
        code: 110, message: "Invalid user id" } }))]);
      await link(r);
      const a: any = await r.publicFigures.account(CLIENT,
        { platform: "instagram", handle: "nobody" });
      expect(a).toMatchObject({ ok: false, code: "provider-error" });
      expect(a.message).toContain("Invalid user id");
    });
});
