// The paid side, against a scripted Meta: nothing live is called.
import { describe, expect, it } from "vitest";
import { ads, ACCT, CLIENT, CR1, ready, spec, SPEC } from "./adskit";

const KEY = (n: number) => `ads-key-${String(n).padStart(8, "0")}`;
const edges = (h: ReturnType<typeof ads>) =>
  h.seen.posts.map((p) => p.path.replace(/^\/v[\d.]+\//, ""));

describe("choosing the account", () => {
  it("reads it with the token in a header, never in an address", async () => {
    const { r, u, h } = await ready();
    expect(u).toMatchObject({ ok: true, account: { currency: "AED",
      active: true, limit: "none" } });
    expect(r.seen.at(-1)!.url).not.toContain(r.token);
    expect(r.seen.at(-1)!.headers.authorization).toBe(`Bearer ${r.token}`);
    expect(h.seen.posts).toHaveLength(0);
  });
  it("without a chosen account every paid call is not-linked", async () => {
    const { r } = await ready();
    const fresh = (await import("./wkit")).rig();
    const w = fresh.host.capabilities.worker;
    expect(await fresh.ads.readLimit(CLIENT)).toMatchObject({ ok: false,
      code: "not-linked" });
    expect(await fresh.connector.createCampaign(w, CLIENT, {
      idempotencyKey: KEY(1), spec: spec() })).toMatchObject({ ok: false });
    expect(r).toBeDefined();
  });
});

describe("a campaign from a plan", () => {
  it("is made paused, with one ad set and two ads", async () => {
    const { r, w, h } = await ready();
    const a: any = await r.connector.createCampaign(w, CLIENT,
      { idempotencyKey: KEY(2), spec: spec() });
    expect(a).toMatchObject({ ok: true, replayed: false, campaign: {
      state: "paused", platform: "meta-ads", totalEnforced: true },
    meta: { adSets: ["9002"], ads: ["9005", "9006"] } });
    expect(edges(h)).toEqual([`act_${ACCT}/campaigns`,
      `act_${ACCT}/adsets`, `act_${ACCT}/adcreatives`,
      `act_${ACCT}/adcreatives`, `act_${ACCT}/ads`, `act_${ACCT}/ads`]);
    for (const p of h.seen.posts) {
      if (p.form.has("status")) expect(p.form.get("status"))
        .toBe("PAUSED");
      expect(p.auth).toBe(`Bearer ${r.token}`);
    }
    const c = h.seen.posts[0]!.form;
    expect([c.get("objective"), c.get("daily_budget"), c.get("spend_cap"),
      c.get("special_ad_categories")]).toEqual(["OUTCOME_TRAFFIC", "5000",
      "30000", '["NONE"]']);
    expect(JSON.parse(h.seen.posts[1]!.form.get("targeting")!)).toEqual({
      geo_locations: { countries: ["AE"] }, age_min: 21, age_max: 55,
      interests: [{ id: "6003", name: "Bakeries" }] });
  });
  it("a repeat with the key touches nothing", async () => {
    const { r, w, h } = await ready();
    const i = { idempotencyKey: KEY(3), spec: spec() };
    const a: any = await r.connector.createCampaign(w, CLIENT, i);
    const n = h.seen.posts.length, calls = r.seen.length;
    const b: any = await r.connector.createCampaign(w, CLIENT, i);
    expect(b).toMatchObject({ ok: true, replayed: true,
      campaign: a.campaign });
    expect(h.seen.posts).toHaveLength(n);
    expect(r.seen).toHaveLength(calls);
    expect(await r.connector.createCampaign(w, CLIENT, { idempotencyKey:
      KEY(3), spec: spec({ limit: "400.00" }) })).toMatchObject({
      ok: false, code: "idempotency-conflict" });
  });
  it("a budget over the caller's limit is refused before any request",
    async () => {
      const { r, w, h } = await ready();
      const before = r.seen.length;
      const a = await r.connector.createCampaign(w, CLIENT, {
        idempotencyKey: KEY(4), spec: spec({ limit: "40.00" }) });
      expect(a).toMatchObject({ ok: false, code: "invalid-input" });
      expect(r.seen).toHaveLength(before);
      expect(h.seen.posts).toHaveLength(0);
    });
  it("the account's own limit is read, and a total above it refused",
    async () => {
      const { r, w, h } = await ready(ads({ acct: {
        spend_cap: "20000", amount_spent: "1000" } }));
      const a: any = await r.connector.createCampaign(w, CLIENT,
        { idempotencyKey: KEY(5), spec: spec() });
      expect(a).toMatchObject({ ok: false, code: "invalid-input" });
      expect(a.message).toContain("spending limit");
      expect(h.seen.posts).toHaveLength(0);
    });
  it("a create with no answer is an unknown outcome, never resent",
    async () => {
      const stuck = { on: true };
      const { r, w, h } = await ready(ads({ stuck }));
      const i = { idempotencyKey: KEY(60), spec: spec() };
      expect(await r.connector.createCampaign(w, CLIENT, i))
        .toMatchObject({ ok: false });
      const made = edges(h).length;
      stuck.on = false;
      for (let n = 0; n < 2; n++) {
        expect(await r.connector.createCampaign(w, CLIENT, i))
          .toMatchObject({ ok: false, message:
            "outcome unknown: look at the account" });
      }
      expect(edges(h).length).toBe(made);
    });
  it("a campaign that stopped part-way resumes without repeating",
    async () => {
      const stuck = { on: true, as: "token" as const };
      const { r, w, h } = await ready(ads({ stuck }));
      const i = { idempotencyKey: KEY(6), spec: spec() };
      const a: any = await r.connector.createCampaign(w, CLIENT, i);
      expect(a.ok).toBe(false);
      const made = edges(h).length;
      stuck.on = false;
      const b: any = await r.connector.createCampaign(w, CLIENT, i);
      expect(b.ok).toBe(true);
      expect(edges(h).filter((e) => e.endsWith("campaigns")))
        .toHaveLength(1);
      expect(edges(h).length - made).toBe(2);
    });
});

describe("special categories", () => {
  it("must be stated; a restricted one bars interests and ages", async () => {
    const { r, w, h } = await ready();
    const no = (settings: object) => r.connector.createCampaign(w, CLIENT,
      { idempotencyKey: KEY(7), spec: spec(settings) });
    const s = spec() as any;
    delete s.platform.settings.specialAdCategories;
    expect(await r.connector.createCampaign(w, CLIENT, { idempotencyKey:
      KEY(8), spec: s })).toMatchObject({ ok: false, code:
      "invalid-input" });
    const a: any = await no({ specialAdCategories: ["HOUSING"],
      specialAdCategoryCountries: ["AE"] });
    expect(a).toMatchObject({ ok: false, code: "invalid-input" });
    expect(a.message).toContain("special ad category");
    expect(await no({ specialAdCategories: ["NONE", "HOUSING"] }))
      .toMatchObject({ ok: false });
    expect(h.seen.posts).toHaveLength(0);
  });
  it("a declared category is passed to Meta", async () => {
    const { r, w, h } = await ready();
    await r.host.ports.store.replace(CLIENT, "audience-spec", {
      ...(await import("./adskit")).aud(), targeting: { locations: ["AE"],
        languages: [], interests: [] } }, 1);
    const a: any = await r.connector.createCampaign(w, CLIENT, {
      idempotencyKey: KEY(9), spec: spec({ specialAdCategories:
        ["CREDIT"], specialAdCategoryCountries: ["AE"] }) });
    expect(a.ok).toBe(true);
    expect(h.seen.posts[0]!.form.get("special_ad_categories"))
      .toBe('["CREDIT"]');
    expect(h.seen.posts[0]!.form.get("special_ad_category_country"))
      .toBe('["AE"]');
  });
});

describe("switching on, pausing and stopping", () => {
  const made = async () => {
    const x = await ready();
    const a: any = await x.r.connector.createCampaign(x.w, CLIENT,
      { idempotencyKey: KEY(10), spec: spec() });
    await x.r.host.ports.store.create(CLIENT, "platform-campaign",
      a.campaign);
    return { ...x, id: a.campaign.id as string };
  };
  it("activating is its own call and switches on what is under it",
    async () => {
      const { r, w, h, id } = await made();
      const n = h.seen.posts.length;
      const a: any = await r.connector.activate(w, CLIENT,
        { idempotencyKey: KEY(11), campaignId: id });
      expect(a).toMatchObject({ ok: true, campaign: { state: "active" } });
      const on = h.seen.posts.slice(n).map((p) => [p.path.slice(-4),
        p.form.get("status")]);
      expect(on).toEqual([["9101", "ACTIVE"], ["9201", "ACTIVE"],
        ["9202", "ACTIVE"], ["9002".replace("9002", h.seen.posts[0]
          ? "9001" : ""), "ACTIVE"]]);
      const again: any = await r.connector.activate(w, CLIENT,
        { idempotencyKey: KEY(11), campaignId: id });
      expect(again.replayed).toBe(true);
      expect(h.seen.posts).toHaveLength(n + 4);
    });
  it("pause changes the campaign alone", async () => {
    const { r, w, h, id } = await made();
    const n = h.seen.posts.length;
    expect(await r.connector.pause(w, CLIENT, { idempotencyKey: KEY(12),
      campaignId: id })).toMatchObject({ ok: true, campaign:
      { state: "paused" } });
    expect(h.seen.posts.slice(n).map((p) => p.form.get("status")))
      .toEqual(["PAUSED"]);
  });
  it("stop-at-once pauses every running campaign and says which",
    async () => {
      const { r, w, h } = await ready();
      const a: any = await r.ads.stopAll(w, CLIENT,
        { idempotencyKey: KEY(13) });
      expect(a).toMatchObject({ ok: true, paused: [{ id: "9301" },
        { id: "9302" }], failed: [] });
      expect(h.status.get("9301")).toBe("PAUSED");
      expect(h.status.get("9302")).toBe("PAUSED");
      const n = h.seen.posts.length;
      await r.ads.stopAll(w, CLIENT, { idempotencyKey: KEY(13) });
      expect(h.seen.posts).toHaveLength(n);
    });
  it("without the capability nothing is written", async () => {
    const { r, h } = await ready();
    expect(await r.ads.stopAll({}, CLIENT, { idempotencyKey: KEY(14) }))
      .toMatchObject({ ok: false, code: "not-permitted" });
    expect(h.seen.posts).toHaveLength(0);
    expect(SPEC && CR1).toBeTruthy();
  });
});
