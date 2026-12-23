// The paid side, against a scripted Pinterest: nothing live is called.
// A campaign is made paused, only lowered, started only in phase 4,
// and a thing Pinterest says is live is paused and refused.
import { describe, expect, it } from "vitest";
import { CLIENT, START, at, body, healthy, json, link, rig }
  from "./kit";
import type { Handler } from "./kit";

const ACCT = "549755885175";
const SPEC = "7d0a0000-0000-4000-8000-0000000000e1";
const AUD = "7d0a0000-0000-4000-8000-000000000001";
const CR1 = "7d0a0000-0000-4000-8000-0000000000c1";
const CR2 = "7d0a0000-0000-4000-8000-0000000000c2";
const KEY = (n: number) => `pin-ads-key-${String(n).padStart(8, "0")}`;

type Call = { method: string; edge: string; body: any };
type Opts = { currency?: string; live?: boolean; dropGroups?: number;
  now?: { daily_spend_cap?: number; lifetime_spend_cap?: number } };

/** A scripted Pinterest that takes ad writes and says what it got. */
function ads(o: Opts = {}) {
  const calls: Call[] = [];
  let n = 100, dropped = 0;
  const made: Record<string, string[]> = { ad_groups: [], ads: [] };
  const edge = (u: URL) => u.pathname.replace(
    new RegExp(`^/v5/ad_accounts/${ACCT}/?`), "");
  const make = (m: string): Handler => at(m, /^ad_accounts\/\d+\/\w+$/,
    (u, r) => {
      const e = edge(u), b = body(r);
      calls.push({ method: m, edge: e, body: b });
      if (e === "ad_groups" && dropped < (o.dropGroups ?? 0)) {
        dropped += 1; throw new Error("connection reset");
      }
      return json(200, { items: b.map((x: any) => {
        const id = String(++n);
        made[e]?.push(id);
        return { data: { id, status: o.live && e === "campaigns"
          && m === "POST" ? "ACTIVE" : x.status } };
      }) });
    });
  const list = (e: string): Handler => at("GET", `ad_accounts/${ACCT}/${e}`,
    () => json(200, { items: (made[e] ?? []).map((id) => ({ id,
      status: "PAUSED" })) }));
  const handlers: Handler[] = [...healthy(),
    at("GET", `ad_accounts/${ACCT}`, () => json(200,
      { id: ACCT, currency: o.currency ?? "AED" })),
    at("GET", `ad_accounts/${ACCT}/campaigns`, () => json(200, { items: [
      { id: "101", status: "PAUSED", daily_spend_cap: 50_000_000,
        ...o.now }] })),
    list("ad_groups"), list("ads"), make("POST"), make("PATCH")];
  return { calls, handlers };
}

const aud = (over: object = {}) => ({ id: AUD, client: CLIENT,
  platform: "pinterest", name: "UAE bakery lovers", source: "targeting",
  targeting: { locations: ["Dubai", "Sharjah"], languages: [],
    interests: [], ageMin: 21, ageMax: 40 }, settings: {}, ...over });

const spec = (settings: object = {}, common: object = {}): any => ({
  id: SPEC, client: CLIENT, period: "2026-12-01-31d",
  statusAtCreation: "paused",
  common: { objective: "traffic", budget: { amount: "50.00", per: "day" },
    total: "300.00", schedule: { start: "2026-12-10T08:00:00.000Z",
      end: "2026-12-17T08:00:00.000Z" }, audiences: [AUD],
    placements: ["feed"], bidding: { strategy: "lowest-cost" },
    creative: [CR1, CR2], tracking: { utm: {} }, ...common },
  platform: { platform: "pinterest-ads", settings: { limit: "500.00",
    adAccountId: ACCT, pins: { [CR1]: "1001", [CR2]: "1002" },
    ...settings } } });

async function ready(o: Opts = {}, phase: number | null = 4,
  a: object = aud()) {
  const h = ads(o);
  const r = rig(h.handlers, (host) => ({ ads: { store: host.ports.store,
    ...(phase === null ? {} : { phase }) } }) as never);
  await link(r);
  await r.host.ports.store.create(CLIENT, "audience-spec", a);
  const w = r.host.capabilities.worker;
  const make = (key: number, s = spec()) => (r.connector as any)
    .createCampaign(w, CLIENT, { idempotencyKey: KEY(key), spec: s });
  return { r, h, w, make, c: r.connector as any };
}
const writes = (h: ReturnType<typeof ads>) => h.calls.map((c) =>
  `${c.method} ${c.edge}`);

describe("a campaign from a plan", () => {
  it("is made paused: campaign, ad group, two ads", async () => {
    const { r, h, make } = await ready();
    const a: any = await make(1);
    expect(a).toMatchObject({ ok: true, replayed: false, campaign: {
      state: "paused", platform: "pinterest-ads", totalEnforced: false,
      platformCampaignIdData: `${ACCT}:101`, total: "300.00" } });
    expect(writes(h)).toEqual(["POST campaigns", "POST ad_groups",
      "POST ads"]);
    const [c, g, d] = h.calls.map((x) => x.body);
    expect(c[0]).toMatchObject({ status: "PAUSED", ad_account_id: ACCT,
      objective_type: "CONSIDERATION", daily_spend_cap: 500_000_000 / 10,
      is_campaign_budget_optimization: true,
      start_time: Date.parse("2026-12-10T08:00:00.000Z") / 1000 });
    expect(g[0]).toMatchObject({ campaign_id: "101", status: "PAUSED",
      billable_event: "CLICKTHROUGH", bid_strategy_type: "AUTOMATIC_BID",
      targeting_spec: { GEO: ["AE-DU", "AE-SH"],
        AGE_BUCKET: ["18-24", "25-34", "35-44"] } });
    expect(d.map((x: any) => [x.pin_id, x.status, x.ad_group_id]))
      .toEqual([["1001", "PAUSED", "102"], ["1002", "PAUSED", "102"]]);
    expect(r.seen.some((q) => q.url.includes(r.token))).toBe(false);
    expect(r.seen.at(-1)!.headers.authorization).toBe(
      `Bearer ${r.token}`);
  });
  it("a lifetime budget is the platform's own total", async () => {
    const { h, make } = await ready();
    const a: any = await make(2, spec({}, { budget: { amount: "300.00",
      per: "lifetime" } }));
    expect(a.campaign.totalEnforced).toBe(true);
    expect(h.calls[0]!.body[0]).toMatchObject({ lifetime_spend_cap:
      300_000_000 });
    expect(h.calls[0]!.body[0]).not.toHaveProperty("daily_spend_cap");
  });
  it("a repeat with the key touches nothing", async () => {
    const { r, h, make } = await ready();
    await make(3);
    const n = h.calls.length, q = r.seen.length;
    expect(await make(3)).toMatchObject({ ok: true, replayed: true });
    expect([h.calls.length, r.seen.length]).toEqual([n, q]);
    expect(await make(3, spec({}, { total: "301.00" }))).toMatchObject({
      ok: false, code: "idempotency-conflict" });
  });
  it("a lost answer is unknown: a repeat sends nothing (4vd)", async () => {
    const { h, make } = await ready({ dropGroups: 1 });
    expect(await make(4)).toMatchObject({ ok: false,
      code: "platform-error" });
    const n = h.calls.length;
    const b: any = await make(4);
    expect(b).toMatchObject({ ok: false, code: "platform-error" });
    expect(b.message).toContain("outcome unknown");
    expect(h.calls).toHaveLength(n);
  });
  it("an answer that names nothing is not asked for twice", async () => {
    const h = ads();
    const r = rig([...healthy(), at("POST",
      `ad_accounts/${ACCT}/campaigns`, () => {
        h.calls.push({ method: "POST", edge: "campaigns", body: [] });
        return { status: 200, headers: {},
          body: new TextEncoder().encode("<html>") };
      }), ...h.handlers], (host) => ({ ads: { store: host.ports.store,
      phase: 4 } }) as never);
    await link(r);
    await r.host.ports.store.create(CLIENT, "audience-spec", aud());
    const make = () => (r.connector as any).createCampaign(
      r.host.capabilities.worker, CLIENT, { idempotencyKey: KEY(9),
        spec: spec() });
    expect((await make()).ok).toBe(false);
    expect((await make()).message).toContain("outcome unknown");
    expect(h.calls).toHaveLength(1);
  });
  it("only the worker writes, and with a key", async () => {
    const { r, c } = await ready();
    const cap = r.host.capabilities.link;
    expect(await c.createCampaign(cap, CLIENT, { idempotencyKey: KEY(5),
      spec: spec() })).toMatchObject({ ok: false, code: "not-permitted" });
    expect(await c.createCampaign(r.host.capabilities.worker, CLIENT,
      { idempotencyKey: "x", spec: spec() })).toMatchObject({
      ok: false, code: "invalid-input" });
  });
});

describe("what is refused before a campaign is made", () => {
  const refuses = async (s: any, o: Opts = {}, a?: object) => {
    const { h, make } = await ready(o, 4, a);
    const x: any = await make(6, s);
    expect(x.ok).toBe(false);
    expect(writes(h)).toEqual([]);
    return x;
  };
  it("a budget or total above the caller's limit", async () => {
    expect(await refuses(spec({ limit: "40.00" }))).toMatchObject({
      code: "invalid-input" });
    expect((await refuses(spec({ limit: "250.00" }))).message)
      .toContain("above the limit");
  });
  it("an account that is not in dirhams", async () => {
    expect((await refuses(spec(), { currency: "USD" })).message)
      .toContain("plans are in AED");
  });
  it("a creative with no Pin, and an unmapped objective", async () => {
    expect((await refuses(spec({ pins: { [CR1]: "1001" } }))).message)
      .toContain("its Pin");
    expect((await refuses(spec({}, { objective: "sales" }))).code)
      .toBe("invalid-input");
  });
  it("a place outside the UAE, interests, an age below 18", async () => {
    const t = (x: object) => aud({ targeting: { locations: ["Dubai"],
      languages: [], interests: [], ...x } });
    expect((await refuses(spec(), {}, t({ locations: ["Riyadh"] })))
      .message).toContain("emirate");
    expect((await refuses(spec(), {}, t({ interests: ["Bakeries"] })))
      .message).toContain("interest");
    expect((await refuses(spec(), {}, t({ ageMin: 16 }))).message)
      .toContain("18");
  });
  it("a plan for another platform or client", async () => {
    const other = spec(); other.platform.platform = "meta-ads";
    expect((await refuses(other)).code).toBe("operation-not-offered");
    const x = spec(); x.client = "someone-else";
    expect((await refuses(x)).code).toBe("client-mismatch");
  });
});

describe("a campaign Pinterest says is live", () => {
  it("is paused again and refused", async () => {
    const { h, make } = await ready({ live: true });
    const x: any = await make(7);
    expect(x).toMatchObject({ ok: false, code: "platform-error" });
    expect(x.message).toContain("not paused");
    expect(writes(h)).toEqual(["POST campaigns", "PATCH campaigns"]);
    expect(h.calls[1]!.body).toEqual([{ id: "101", status: "PAUSED" }]);
  });
});

describe("lowering", () => {
  const made = async (o: Opts = {}) => {
    const x = await ready(o);
    const a: any = await x.make(8);
    await x.r.host.ports.store.create(CLIENT, "platform-campaign",
      a.campaign);
    return { ...x, id: a.campaign.id as string };
  };
  const upd = (x: Awaited<ReturnType<typeof made>>, key: number,
    s: any) => x.c.updateCampaign(x.w, CLIENT, { idempotencyKey: KEY(key),
    campaignId: x.id, spec: s });
  it("a lower budget and total are sent", async () => {
    const x = await made();
    const r = await upd(x, 9, spec({}, { budget: { amount: "30.00",
      per: "day" }, total: "200.00" }));
    expect(r).toMatchObject({ ok: true, campaign: { total: "200.00" } });
    expect(x.h.calls.at(-1)).toMatchObject({ method: "PATCH", edge:
      "campaigns", body: [{ id: "101", daily_spend_cap: 30_000_000 }] });
  });
  it("a higher budget or total is refused, nothing sent", async () => {
    const x = await made();
    const n = x.h.calls.length;
    expect(await upd(x, 10, spec({}, { budget: { amount: "60.00",
      per: "day" } }))).toMatchObject({ ok: false, code:
      "invalid-input" });
    expect(await upd(x, 11, spec({}, { total: "400.00" }))).toMatchObject(
      { ok: false, code: "invalid-input" });
    expect(x.h.calls).toHaveLength(n);
  });
  it("the kind of budget cannot change", async () => {
    const x = await made({ now: { lifetime_spend_cap: 50_000_000 } });
    expect(await upd(x, 12, spec())).toMatchObject({ ok: false,
      message: expect.stringContaining("kind of budget") });
  });
});

describe("switching on and off", () => {
  const made = async (phase: number | null) => {
    const x = await ready({}, phase);
    const a: any = await x.make(13);
    await x.r.host.ports.store.create(CLIENT, "platform-campaign",
      a.campaign);
    return { ...x, id: a.campaign.id as string, n: x.h.calls.length };
  };
  const sw = (x: Awaited<ReturnType<typeof made>>, m: string,
    key: number) => x.c[m](x.w, CLIENT, { idempotencyKey: KEY(key),
    campaignId: x.id });
  it("starting waits for phase 4; nothing is sent before", async () => {
    for (const phase of [null, 3]) {
      const x = await made(phase);
      expect(await sw(x, "activate", 14)).toMatchObject({ ok: false,
        code: "not-permitted" });
      expect(x.h.calls).toHaveLength(x.n);
    }
  });
  it("starting takes the ads, the ad group, then the campaign", async () => {
    const x = await made(4);
    const r: any = await sw(x, "activate", 15);
    expect(r).toMatchObject({ ok: true, campaign: { state: "active" } });
    const sent = x.h.calls.slice(x.n);
    expect(sent.map((c) => c.edge)).toEqual(["ads", "ad_groups",
      "campaigns"]);
    expect(sent.every((c) => c.body.every((i: any) => i.status
      === "ACTIVE"))).toBe(true);
  });
  it("pausing needs no phase and takes the campaign first", async () => {
    const x = await made(null);
    const r: any = await sw(x, "pause", 16);
    expect(r).toMatchObject({ ok: true, campaign: { state: "paused" } });
    expect(x.h.calls.slice(x.n).map((c) => c.edge)).toEqual([
      "campaigns", "ad_groups", "ads"]);
  });
  it("an unknown campaign is not found, and nothing is sent", async () => {
    const x = await made(4);
    expect(await x.c.pause(x.w, CLIENT, { idempotencyKey: KEY(17),
      campaignId: "7d0a0000-0000-4000-8000-0000000000ff" }))
      .toMatchObject({ ok: false, code: "not-found" });
    expect(x.h.calls).toHaveLength(x.n);
  });
});

describe("what is not offered", () => {
  it("a raised total, an account limit, an audience", async () => {
    const { w, c } = await ready();
    for (const [m, i] of [["raiseTotal", {}], ["setAccountLimit", {}],
      ["createAudience", {}]] as const) {
      expect(await c[m](w, CLIENT, { idempotencyKey: KEY(20), ...i }))
        .toMatchObject({ ok: false, code: "operation-not-offered" });
    }
    expect(START).toBeDefined();
  });
});

describe("the campaign record is the shared one", () => {
  const made = async (phase: number | null = 4) => {
    const x = await ready({}, phase);
    const a: any = await x.make(30);
    return { ...x, a };
  };
  it("names the account and the campaign, and the store takes it",
    async () => {
      const { r, a } = await made();
      expect(a.campaign).toMatchObject({ platform: "pinterest-ads",
        platformCampaignIdData: `${ACCT}:101`, client: CLIENT });
      expect(a.pinterest).toEqual({ account: ACCT, campaign: "101",
        adGroups: ["102"], ads: ["103", "104"] });
      const kept: any = await r.host.ports.store.create(CLIENT,
        "platform-campaign", a.campaign);
      expect(kept.ok).toBe(true);
    });
  it("the groups and ads are read from Pinterest when switching",
    async () => {
      const x = await made();
      await x.r.host.ports.store.create(CLIENT, "platform-campaign",
        x.a.campaign);
      const n = x.h.calls.length;
      const s: any = await x.c.activate(x.w, CLIENT, { idempotencyKey:
        KEY(31), campaignId: x.a.campaign.id });
      expect(s).toMatchObject({ ok: true, campaign: { state: "active" } });
      const urls = x.r.seen.map((q) => q.url);
      expect(urls.some((u) => /ad_groups\?.*campaign_ids=101/.test(u)))
        .toBe(true);
      expect(urls.some((u) => /\/ads\?.*campaign_ids=101/.test(u)))
        .toBe(true);
      expect(x.h.calls.slice(n).map((c) => c.edge)).toEqual(["ads",
        "ad_groups", "campaigns"]);
    });
  it("a record of another platform is not this connector's", async () => {
    const x = await made();
    const other = { ...x.a.campaign, platform: "x-ads" };
    await x.r.host.ports.store.create(CLIENT, "platform-campaign", other);
    const n = x.h.calls.length;
    expect(await x.c.pause(x.w, CLIENT, { idempotencyKey: KEY(32),
      campaignId: other.id })).toMatchObject({ ok: false,
      code: "operation-not-offered" });
    expect(x.h.calls).toHaveLength(n);
  });
  it("no store from the host: nothing is looked up or sent", async () => {
    const r = rig(ads().handlers, () => ({ ads: { phase: 4 } }) as never);
    await link(r);
    expect(await (r.connector as any).pause(r.host.capabilities.worker,
      CLIENT, { idempotencyKey: KEY(33), campaignId:
        "7d0a0000-0000-4000-8000-0000000000aa" })).toMatchObject({
      ok: false, code: "not-linked" });
  });
});
