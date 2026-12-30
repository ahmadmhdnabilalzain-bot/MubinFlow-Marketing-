// The composed public-figures port: each route, each refusal.
import { describe, expect, it } from "vitest";
import {
  MARKETING_PUBLIC_LAPSED, marketingPublicIsOff, marketingPublicOff,
  marketingPublicRoute, marketingRefuse,
  marketingScriptedPublic, type MarketingClock, type MarketingPublicFigures,
  type MarketingScriptedPublic,
} from "../../../src/marketing";

const clock: MarketingClock = {
  now: async () => ({ ok: true as const,
    instant: "2026-12-06T09:00:00.000Z" }),
  localDate: async () => ({ ok: true as const, date: "2026-12-06" }),
};
const ONE = { client: "c1" };
const account = (platform: "instagram" | "tiktok" | "facebook" | "youtube",
  handle: string): MarketingScriptedPublic => ({
  account: { platform, handle, followers: 100, following: 5,
    postCount: 9, verified: false, notRead: [],
    address: `https://example.com/${handle}` }, posts: [] });
const scripted = (...a: MarketingScriptedPublic[]) =>
  marketingScriptedPublic(clock, a);
const who = (platform: "instagram" | "tiktok" | "facebook" | "youtube"
  | "x", handle: string) => ({ platform, handle });
const asks = (port: MarketingPublicFigures, platform: "instagram"
  | "tiktok" | "facebook" | "youtube" | "x", handle: string) =>
  port.account(ONE.client, who(platform, handle)) as Promise<any>;

describe("the composed public figures port", () => {
  it("Instagram: the client's own grant answers first", async () => {
    const meta = scripted(account("instagram", "viaclient"));
    const provider = scripted(account("instagram", "viaclient"));
    const port = marketingPublicRoute({ meta: meta.port,
      provider: provider.port });
    const a = await asks(port, "instagram", "viaclient");
    expect(a.ok).toBe(true);
    expect(meta.test.calls.account).toBe(1);
    expect(provider.test.calls.account).toBe(0);
  });
  it("Instagram: with no grant the provider answers", async () => {
    const meta = scripted();
    const provider = scripted(account("instagram", "viaprovider"));
    const port = marketingPublicRoute({ meta: meta.port,
      provider: provider.port });
    expect((await asks(port, "instagram", "viaprovider")).ok).toBe(true);
    expect(meta.test.calls.account).toBe(1);
    expect(provider.test.calls.account).toBe(1);
  });
  it("Instagram: with neither, the refusal names both ways", async () => {
    const port = marketingPublicRoute({ meta: scripted().port,
      provider: marketingPublicOff() });
    const a = await asks(port, "instagram", "nobody");
    expect(a).toMatchObject({ ok: false, code: "not-connected" });
    expect(a.message).toMatch(/Meta link/);
    expect(a.message).toMatch(/data provider/);
    const bare = await asks(marketingPublicRoute({}), "instagram", "x1");
    expect(bare).toMatchObject({ ok: false, code: "not-connected" });
    expect(bare.message).toMatch(/Meta link.*data provider/);
  });
  it("Instagram: Meta's own refusal is passed on, not bypassed",
    async () => {
      const meta: MarketingPublicFigures = { can: async () => true,
        account: async () => marketingRefuse("rate-limited", "come back"),
        posts: async () => marketingRefuse("rate-limited", "come back") };
      const provider = scripted(account("instagram", "rival"));
      const port = marketingPublicRoute({ meta, provider: provider.port });
      expect(await asks(port, "instagram", "rival"))
        .toMatchObject({ ok: false, code: "rate-limited" });
      expect(provider.test.calls.account).toBe(0);
    });
  it("a route with no adapter is off, and one with an adapter is not",
    () => {
      expect(marketingPublicIsOff(marketingPublicRoute({}))).toBe(true);
      expect(marketingPublicIsOff(marketingPublicOff())).toBe(true);
      expect(marketingPublicIsOff(marketingPublicRoute({
        provider: scripted().port }))).toBe(false);
    });
  it("Instagram: a lapsed Meta link falls through, and says so",
    async () => {
      const meta: MarketingPublicFigures = { can: async () => true,
        account: async () => marketingRefuse("not-offered",
          `${MARKETING_PUBLIC_LAPSED}. Meta said 190`),
        posts: async () => marketingRefuse("not-offered",
          `${MARKETING_PUBLIC_LAPSED}. Meta said 190`) };
      const provider = scripted(account("instagram", "rival"));
      const port = marketingPublicRoute({ meta, provider: provider.port });
      const a = await asks(port, "instagram", "rival");
      expect(a.ok).toBe(true);
      expect(a.account.notRead.at(-1)).toMatchObject({
        what: "the client's own Meta link" });
      expect(a.account.notRead.at(-1).why).toMatch(/lapsed/);
      const p = await port.posts("c1", { ...who("instagram", "rival"),
        since: "2026-11-01", max: 3 }) as any;
      expect(p.ok).toBe(true);
      expect(p.notRead.at(-1).what).toBe("the client's own Meta link");
      const off = await asks(marketingPublicRoute({ meta,
        provider: marketingPublicOff() }), "instagram", "rival");
      expect(off).toMatchObject({ ok: false, code: "not-connected" });
      expect(off.message).toMatch(/lapsed.*data provider/);
    });
  it("TikTok and Facebook: the provider", async () => {
    const provider = scripted(account("tiktok", "tt1"),
      account("facebook", "fb1"));
    const meta = scripted(account("instagram", "ig1"));
    const port = marketingPublicRoute({ meta: meta.port,
      provider: provider.port });
    expect((await asks(port, "tiktok", "tt1")).ok).toBe(true);
    expect((await asks(port, "facebook", "fb1")).ok).toBe(true);
    expect(meta.test.calls.account).toBe(0);
  });
  it("TikTok and Facebook with no provider: a refusal naming it",
    async () => {
      const port = marketingPublicRoute({ meta: scripted().port });
      for (const p of ["tiktok", "facebook"] as const) {
        const a = await asks(port, p, "x1");
        expect(a).toMatchObject({ ok: false, code: "not-connected" });
        expect(a.message).toMatch(/provider's token/);
      }
    });
  it("YouTube: Google first; with no source, a refusal naming it",
    async () => {
      const google = scripted(account("youtube", "chan"));
      const port = marketingPublicRoute({ google: google.port });
      expect((await asks(port, "youtube", "chan")).ok).toBe(true);
      const a = await asks(marketingPublicRoute({
        meta: scripted().port }), "youtube", "chan");
      expect(a).toMatchObject({ ok: false, code: "not-connected" });
      expect(a.message).toMatch(/Google/);
    });
  it("YouTube: the provider only where Google is not connected (5dq)",
    async () => {
      const google = scripted(account("youtube", "chan"));
      const provider = scripted(account("youtube", "chan"));
      const port = marketingPublicRoute({ google: google.port,
        provider: provider.port });
      expect((await asks(port, "youtube", "chan")).ok).toBe(true);
      expect(provider.test.calls.account).toBe(0);
      const none = marketingPublicRoute({ provider: provider.port });
      expect((await asks(none, "youtube", "chan")).ok).toBe(true);
      expect(provider.test.calls.account).toBe(1);
    });
  it("LinkedIn, X and Snapchat: the provider, and it is named",
    async () => {
      const provider = scripted(account("x" as never, "dune"));
      const port = marketingPublicRoute({ provider: provider.port });
      expect((await asks(port, "x", "dune")).ok).toBe(true);
      const off = marketingPublicRoute({ google: scripted().port });
      for (const p of ["linkedin", "x", "snapchat"] as const) {
        const a = await asks(off, p as never, "dune");
        expect(a).toMatchObject({ ok: false, code: "not-connected" });
        expect(a.message).toMatch(/data provider/);
      }
    });
  it("an adapter that answers for the platform keeps its own words",
    async () => {
      const google: MarketingPublicFigures = { can: async () => true,
        account: async () => marketingRefuse("not-offered", "its page "
          + "does not say the header is read"),
        posts: async () => marketingRefuse("not-offered", "same") };
      const a = await asks(marketingPublicRoute({ google }), "youtube",
        "chan");
      expect(a).toMatchObject({ ok: false, code: "not-offered" });
      expect(a.message).toMatch(/header is read/);
    });
  it("another platform is not offered", async () => {
    const port = marketingPublicRoute({ meta: scripted().port,
      provider: scripted().port, google: scripted().port });
    expect(await asks(port, "whatsapp-channel" as never, "someone"))
      .toMatchObject({
        ok: false, code: "not-offered" });
  });
  it("posts take the same routes and refusals", async () => {
    const provider = scripted(account("tiktok", "tt1"));
    const port = marketingPublicRoute({ provider: provider.port });
    const q = { since: "2026-11-01", max: 5 };
    expect(await port.posts("c1", { ...who("tiktok", "tt1"), ...q }))
      .toMatchObject({ ok: true, posts: [] });
    expect(await port.posts("c1", { ...who("instagram", "ig1"), ...q }))
      .toMatchObject({ ok: false, code: "not-connected" });
    expect(await port.posts("c1", { ...who("whatsapp-channel" as never, "p1"),
      ...q })).toMatchObject({ ok: false, code: "not-offered" });
  });
});
