// Boosts, limits, spend and results, lowering a campaign, and what
// stays refused. A scripted Meta; nothing live is called.
import { describe, expect, it } from "vitest";
import { ads, ACCT, CLIENT, ready, spec } from "./adskit";

const KEY = (n: number) => `more-key-${String(n).padStart(8, "0")}`;
const meta = (over: object = {}) => ({ limit: "100.00",
  specialAdCategories: ["NONE"], optimizationGoal: "LINK_CLICKS",
  billingEvent: "IMPRESSIONS", countries: ["AE"], days: 3,
  objective: "traffic", ...over });
const boost = (n: number, over: object = {}, m: object = meta()): any => ({
  idempotencyKey: KEY(n), platform: "meta-ads", platformPostId: "1001_501",
  amount: "60.00", total: "90.00", meta: m, ...over });

describe("a boost", () => {
  it("is made paused from a Facebook post, once for a key", async () => {
    const { r, w, h } = await ready();
    const a: any = await r.connector.boost(w, CLIENT, boost(1));
    expect(a).toMatchObject({ ok: true, replayed: false, campaign:
      { state: "paused", total: "90.00" } });
    const f = h.seen.posts.map((p) => p.form);
    expect(f[0]!.get("lifetime_budget")).toBe("6000");
    expect(f[0]!.get("spend_cap")).toBe("9000");
    expect(f.find((x) => x.has("object_story_id"))!.get("object_story_id"))
      .toBe("1001_501");
    for (const x of f) if (x.has("status")) expect(x.get("status"))
      .toBe("PAUSED");
    const n = h.seen.posts.length;
    expect(await r.connector.boost(w, CLIENT, boost(1))).toMatchObject({
      ok: true, replayed: true });
    expect(h.seen.posts).toHaveLength(n);
  });
  it("over the caller's limit is refused before any request", async () => {
    const { r, w, h } = await ready();
    const before = r.seen.length;
    expect(await r.connector.boost(w, CLIENT, boost(2, {},
      meta({ limit: "50.00" })))).toMatchObject({ ok: false, code:
      "invalid-input" });
    expect(r.seen).toHaveLength(before);
    expect(h.seen.posts).toHaveLength(0);
  });
  it("asks for what the port cannot carry, and refuses Instagram",
    async () => {
      const { r, w } = await ready();
      expect(await r.connector.boost(w, CLIENT, boost(3, { meta: {} })))
        .toMatchObject({ ok: false, code: "invalid-input" });
      expect(await r.connector.boost(w, CLIENT, boost(4, {
        platformPostId: "18001" }))).toMatchObject({ ok: false, code:
        "operation-not-offered" });
      expect(await r.connector.boost(w, CLIENT, boost(5, {
        platform: "instagram" }))).toMatchObject({ ok: false, code:
        "operation-not-offered" });
    });
});

describe("the account's limit", () => {
  it("is read, set in the account's currency and read back", async () => {
    const { r, w, h } = await ready();
    const a: any = await r.ads.readLimit(CLIENT);
    expect(a.account).toMatchObject({ currency: "AED", limit: "none" });
    const s: any = await r.connector.setAccountLimit(w, CLIENT, {
      idempotencyKey: KEY(6), platform: "meta-ads", amount: "250.00" });
    expect(s).toMatchObject({ ok: true, account: { limit: "250.00" } });
    expect(h.seen.posts.at(-1)!.form.get("spend_cap")).toBe("250.00");
    expect(await r.connector.setAccountLimit(w, CLIENT, {
      idempotencyKey: KEY(7), platform: "meta-ads", amount: "0.00" }))
      .toMatchObject({ ok: false, code: "invalid-input" });
  });
  it("a limit that did not land as asked is put back", async () => {
    const { r, w, h } = await ready(ads({ acct: { spend_cap: "10000" },
      lying: true }));
    const a: any = await r.connector.setAccountLimit(w, CLIENT, {
      idempotencyKey: KEY(8), platform: "meta-ads", amount: "400.00" });
    expect(a).toMatchObject({ ok: false, code: "platform-error" });
    expect(a.message).toContain("did not land");
    expect(h.seen.posts.map((p) => p.form.get("spend_cap")))
      .toEqual(["400.00", "100.00"]);
  });
});

describe("spend and results", () => {
  const days = ["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04",
    "2026-12-05", "2026-12-06", "2026-12-07"];
  it("seven days of spend, one day Meta gave no row for", async () => {
    const { r, h } = await ready(ads({ days: days.filter((d) =>
      d !== "2026-12-05") }));
    const a: any = await r.connector.readSpend(CLIENT, { platform:
      "meta-ads", from: "2026-12-01", to: "2026-12-07" });
    expect(a.ok).toBe(true);
    expect(a.notGiven).toEqual(["2026-12-05"]);
    expect(a.unmapped).toHaveLength(6);
    expect(a.unmapped[0].reported).toEqual({ value: "12.50",
      currency: "AED" });
    const q = r.seen.at(-1)!;
    expect(q.url).toContain("time_increment=1");
    expect(JSON.stringify(h.seen.posts)).not.toContain(r.token);
  });
  it("a campaign the store knows is given by its own id", async () => {
    const { r, w } = await ready(ads({ days: ["2026-12-01"] }));
    const c: any = await r.connector.createCampaign(w, CLIENT, {
      idempotencyKey: KEY(9), spec: spec() });
    await r.host.ports.store.create(CLIENT, "platform-campaign", {
      ...c.campaign, platformCampaignIdData: "9001" });
    const a: any = await r.connector.readSpend(CLIENT, { platform:
      "meta-ads", from: "2026-12-01", to: "2026-12-01" });
    expect(a.spend).toEqual([{ platform: "meta-ads", day: "2026-12-01",
      reported: { value: "12.50", currency: "AED" },
      campaign: c.campaign.id }]);
  });
  it("results by day at three levels; a missing figure is not given",
    async () => {
      const { r } = await ready(ads({ days }));
      const a: any = await r.connector.readResults(CLIENT, { platform:
        "meta-ads", from: "2026-12-01", to: "2026-12-07" });
      const d = a.answer.data;
      expect(a.answer.platform).toBe("meta-ads");
      expect(d.campaigns).toHaveLength(7);
      expect(d.adsets[0]).toMatchObject({ adset: "9101", clicks: "40",
        attribution_setting: "7d_click", results: "not given" });
      const gap = d.ads.find((x: any) => x.day === "2026-12-03");
      expect(gap.reach).toBe("not given");
      expect(gap.reach).not.toBe(0);
      expect(d.attribution).toContain("attribution_setting");
    });
  it("an overlong or backwards span is refused", async () => {
    const { r } = await ready();
    expect(await r.connector.readSpend(CLIENT, { platform: "meta-ads",
      from: "2026-12-07", to: "2026-12-01" })).toMatchObject({ ok: false });
    expect(await r.connector.readSpend(CLIENT, { platform: "meta-ads",
      from: "2026-01-01", to: "2026-12-01" })).toMatchObject({ ok: false });
  });
});

describe("lowering a campaign, and what stays refused", () => {
  it("lowers, never raises", async () => {
    const { r, w, h } = await ready(ads({ current: {
      daily_budget: "5000", spend_cap: "30000" } }));
    const c: any = await r.connector.createCampaign(w, CLIENT, {
      idempotencyKey: KEY(10), spec: spec() });
    await r.host.ports.store.create(CLIENT, "platform-campaign",
      c.campaign);
    const low = spec({}, { budget: { amount: "40.00", per: "day" },
      total: "200.00" });
    const a: any = await r.connector.updateCampaign(w, CLIENT, {
      idempotencyKey: KEY(11), campaignId: c.campaign.id, spec: low });
    expect(a).toMatchObject({ ok: true, campaign: { total: "200.00" } });
    expect(h.seen.posts.at(-1)!.form.get("daily_budget")).toBe("4000");
    expect(h.seen.posts.at(-1)!.form.get("spend_cap")).toBe("20000");
    const up = spec({}, { total: "400.00" });
    expect(await r.connector.updateCampaign(w, CLIENT, { idempotencyKey:
      KEY(12), campaignId: c.campaign.id, spec: up })).toMatchObject({
      ok: false, code: "invalid-input" });
  });
  it("audiences and raising a total are refused with their reasons",
    async () => {
      const { r, w } = await ready();
      const a: any = await r.connector.createAudience(w, CLIENT, {
        idempotencyKey: KEY(13), audience: {} as never });
      expect(a).toMatchObject({ ok: false, code: "operation-not-offered" });
      expect(a.message).toContain("consent record");
      expect(await r.connector.raiseTotal(w, CLIENT, { idempotencyKey:
        KEY(14), campaignId: "x", total: "1.00" })).toMatchObject({
        ok: false, code: "operation-not-offered" });
      expect(await r.connector.readInvoices(CLIENT, { platform:
        "meta-ads", from: "2026-12-01", to: "2026-12-02" }))
        .toMatchObject({ ok: false, code: "operation-not-offered" });
    });
  it("the token never appears in an address or an answer", async () => {
    const { r, w } = await ready();
    const a = await r.connector.createCampaign(w, CLIENT, {
      idempotencyKey: KEY(15), spec: spec() });
    expect(JSON.stringify(a)).not.toContain(r.token);
    for (const q of r.seen) expect(q.url).not.toContain(r.token);
  });
});
