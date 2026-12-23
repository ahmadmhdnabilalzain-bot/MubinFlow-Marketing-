// The paid side, against a scripted X Ads API: nothing live is called.
// A campaign is made paused, only lowered, started only in phase 4,
// every request is signed OAuth 1.0a, and a thing X says is live is
// paused again and refused.
import { describe, expect, it } from "vitest";
import { xAdsSignature } from "../src";
import { CLIENT, json, rig } from "./kit";
import type { Handler } from "./kit";

const ACCT = "18ce54d4x5t";
const FI = "lygyi";
const SPEC = "7d0a0000-0000-4000-8000-0000000000e1";
const AUD = "7d0a0000-0000-4000-8000-000000000001";
const CR1 = "7d0a0000-0000-4000-8000-0000000000c1";
const CR2 = "7d0a0000-0000-4000-8000-0000000000c2";
const KEY = (n: number) => `x-ads-key-${String(n).padStart(8, "0")}`;
const CREDS = { consumerKey: "ck-" + "a".repeat(8), consumerSecret:
  "cs-" + "b".repeat(8), token: "tk-" + "c".repeat(8), tokenSecret:
  "ts-" + "d".repeat(8) };

type Call = { method: string; path: string; form: Record<string, string>;
  auth: string };
type Opts = { currency?: string; live?: boolean; places?: string[];
  credit?: string; dropLine?: number;
  now?: Record<string, string>; running?: string[] };

/** A scripted X Ads API that takes writes and says what it got. */
function adsApi(o: Opts = {}) {
  const calls: Call[] = [];
  let n = 0, dropped = 0;
  const handler: Handler = (r, u) => {
    if (u.hostname !== "ads-api.x.com") return undefined;
    const path = u.pathname.replace(/^\/12\//, "");
    const form = Object.fromEntries(new URLSearchParams(r.body
      ? new TextDecoder().decode(r.body) : u.search));
    const p = path.replace(`accounts/${ACCT}/`, "");
    if (r.method !== "GET") calls.push({ method: r.method, path: p, form,
      auth: r.headers.authorization! });
    return route(r.method, p, form, u);
  };
  const route = (m: string, p: string, f: Record<string, string>,
    u: URL) => {
    if (m === "GET" && p === `funding_instruments/${FI}`) return json(200,
      { data: { id: FI, currency: o.currency ?? "AED",
        credit_limit_local_micro: o.credit ?? "0" } });
    if (m === "GET" && p === "targeting_criteria/locations") {
      const q = u.searchParams.get("q") ?? "";
      return json(200, { data: (o.places ?? ["Dubai", "Sharjah",
        "United Arab Emirates"]).filter((x) => x === q).map((x) => ({
        name: x, targeting_value: `loc-${x.toLowerCase().slice(0, 3)}` })) });
    }
    if (m === "GET" && p === "campaigns/c1") return json(200, { data: {
      daily_budget_amount_local_micro: "50000000",
      total_budget_amount_local_micro: "300000000", ...o.now } });
    if (m === "GET" && p === "line_items") return json(200, { data: (
      o.running ?? ["l1"]).map((id) => ({ id })) });
    if (m === "POST" && p === "campaigns") return json(200, { data: {
      id: "c1", entity_status: o.live ? "ACTIVE" : f.entity_status } });
    if (m === "POST" && p === "line_items") {
      if (dropped < (o.dropLine ?? 0)) {
        dropped += 1; throw new Error("connection reset");
      }
      return json(200, { data: { id: `l${++n}`, entity_status:
        f.entity_status } });
    }
    if (m === "POST") return json(200, { data: { id: "t1" } });
    if (m === "PUT") return json(200, { data: { entity_status:
      f.entity_status } });
    return undefined;
  };
  return { calls, handlers: [handler] };
}

const aud = (over: object = {}) => ({ id: AUD, client: CLIENT,
  platform: "x-ads", name: "UAE bakery lovers", source: "targeting",
  targeting: { locations: ["Dubai", "Sharjah"], languages: [],
    interests: [] }, settings: {}, ...over });

const spec = (settings: object = {}, common: object = {}): any => ({
  id: SPEC, client: CLIENT, period: "2026-12-01-31d",
  statusAtCreation: "paused",
  common: { objective: "engagement", budget: { amount: "50.00",
    per: "day" }, total: "300.00", schedule: { start:
    "2026-12-10T08:00:00.000Z", end: "2026-12-17T08:00:00.000Z" },
  audiences: [AUD], placements: ["feed"], bidding: { strategy:
    "lowest-cost" }, creative: [CR1, CR2], tracking: { utm: {} },
  ...common },
  platform: { platform: "x-ads", settings: { limit: "500.00",
    accountId: ACCT, fundingInstrumentId: FI, tweets: { [CR1]: "9001",
      [CR2]: "9002" }, ...settings } } });

async function ready(o: Opts = {}, phase: number | null = 4,
  a: object = aud(), creds: boolean = true) {
  const h = adsApi(o);
  const ads = { credentials: async () => creds ? CREDS : undefined,
    ...(phase === null ? {} : { phase }) };
  const r = rig(h.handlers, () => ({ ads }) as never);
  await r.host.ports.store.create(CLIENT, "audience-spec", a);
  const w = r.host.capabilities.worker;
  const c = r.connector as any;
  const make = (key: number, s = spec()) => c.createCampaign(w, CLIENT,
    { idempotencyKey: KEY(key), spec: s });
  return { r, h, w, c, make };
}
const writes = (h: ReturnType<typeof adsApi>) => h.calls.map((c) =>
  `${c.method} ${c.path}`);

describe("the OAuth 1.0a signature", () => {
  it("matches the worked example of X's own signing guide", () => {
    const h = xAdsSignature("POST", "https://api.twitter.com/1.1/"
      + "statuses/update.json", { include_entities: "true", status:
      "Hello Ladies + Gentlemen, a signed OAuth request!" }, {
      consumerKey: "xvz1evFS4wEEPTGEFPHBog", consumerSecret:
        "kAcSOqF21Fu85e7zjz7ZN2U4ZRhfV3WpwPAoE3Z7kBw", token:
        "370773112-GmHxMAgYyLbNEtIKZeRNFsMKPR9EyMZeS9weJAEb",
      tokenSecret: "LswwdoUaIvS8ltyTt5jkRh4J50vUPVVHtR2YPi5kE" },
    "kYjzVBB8Y0ZFabxSWbWovY3uYSQ2pTgmZeNu2VS4cg", "1318622958");
    expect(h).toContain('oauth_signature="hCtSmYh%2BiHYCEqBWrE7C7hYmtUk'
      + '%3D"');
  });
});

describe("an ad write whose answer cannot be read", () => {
  it("is not sent a second time", async () => {
    let sent = 0;
    const h = adsApi();
    const unread: Handler = (q, u) => {
      if (q.method !== "POST" || !u.pathname.endsWith("/campaigns")) {
        return undefined;
      }
      sent += 1;
      return { status: 200, headers: {},
        body: new TextEncoder().encode("<html>") };
    };
    const r = rig([unread, ...h.handlers], () => ({ ads: { phase: 4,
      credentials: async () => CREDS } }) as never);
    await r.host.ports.store.create(CLIENT, "audience-spec", aud());
    const make = () => (r.connector as any).createCampaign(
      r.host.capabilities.worker, CLIENT, { idempotencyKey: KEY(90),
        spec: spec() });
    expect((await make()).ok).toBe(false);
    expect((await make()).message).toContain("outcome unknown");
    expect(sent).toBe(1);
  });
});

describe("a campaign from a plan", () => {
  it("is made paused: campaign, line item, places, Posts", async () => {
    const { r, h, make } = await ready();
    const a: any = await make(1);
    expect(a).toMatchObject({ ok: true, replayed: false, campaign: {
      state: "paused", platform: "x-ads", totalEnforced: true,
      platformCampaignIdData: `${ACCT}:c1`, total: "300.00" } });
    expect(writes(h)).toEqual(["POST campaigns", "POST line_items",
      "POST targeting_criteria", "POST targeting_criteria",
      "POST promoted_tweets"]);
    const [c, l, t1, t2, p] = h.calls.map((x) => x.form);
    expect(c).toMatchObject({ entity_status: "PAUSED",
      funding_instrument_id: FI, daily_budget_amount_local_micro:
      "50000000", total_budget_amount_local_micro: "300000000",
    start_time: "2026-12-10T08:00:00.000Z" });
    expect(l).toMatchObject({ campaign_id: "c1", entity_status: "PAUSED",
      objective: "ENGAGEMENTS", product_type: "PROMOTED_TWEETS",
      bid_strategy: "AUTO" });
    expect([t1!.targeting_value, t2!.targeting_value]).toEqual(
      ["loc-dub", "loc-sha"]);
    expect(p).toMatchObject({ line_item_id: "l1", tweet_ids: "9001,9002" });
    for (const q of r.seen) {
      expect(q.url.startsWith("https://ads-api.x.com/12/")).toBe(true);
      expect(q.headers.authorization).toMatch(/^OAuth .*oauth_signature=/);
      const out = q.url + new TextDecoder().decode(q.body
        ?? new Uint8Array());
      // the two secrets are never sent; the two ids sit in the header
      for (const s of [CREDS.consumerSecret, CREDS.tokenSecret]) {
        expect(out + q.headers.authorization).not.toContain(s);
      }
      for (const s of [CREDS.consumerKey, CREDS.token]) {
        expect(out).not.toContain(s);
        expect(q.headers.authorization).toContain(s);
      }
    }
  });
  it("a lifetime budget carries only the total", async () => {
    const { h, make } = await ready();
    await make(2, spec({}, { budget: { amount: "300.00",
      per: "lifetime" } }));
    expect(h.calls[0]!.form).not.toHaveProperty(
      "daily_budget_amount_local_micro");
    expect(h.calls[0]!.form.total_budget_amount_local_micro).toBe(
      "300000000");
  });
  it("a cap on a bid is sent in micro units", async () => {
    const { h, make } = await ready();
    await make(3, spec({}, { objective: "traffic", bidding: {
      strategy: "bid-cap", cap: "1.20" } }));
    expect(h.calls[1]!.form).toMatchObject({ bid_strategy: "MAX",
      bid_amount_local_micro: "1200000", objective: "WEBSITE_CLICKS" });
  });
  it("a repeat with the key touches nothing", async () => {
    const { r, h, make } = await ready();
    await make(4);
    const n = h.calls.length, q = r.seen.length;
    expect(await make(4)).toMatchObject({ ok: true, replayed: true });
    expect([h.calls.length, r.seen.length]).toEqual([n, q]);
    expect(await make(4, spec({}, { total: "301.00" }))).toMatchObject({
      ok: false, code: "idempotency-conflict" });
  });
  it("a lost answer is unknown: a repeat sends nothing (4vd)", async () => {
    const { h, make } = await ready({ dropLine: 1 });
    expect(await make(5)).toMatchObject({ ok: false,
      code: "platform-error" });
    const n = h.calls.length;
    const b: any = await make(5);
    expect(b).toMatchObject({ ok: false, code: "platform-error" });
    expect(b.message).toContain("outcome unknown");
    expect(h.calls).toHaveLength(n);
  });
  it("only the worker writes, with a key and the client's creds", async () => {
    const { r, c } = await ready();
    expect(await c.createCampaign(r.host.capabilities.link, CLIENT,
      { idempotencyKey: KEY(6), spec: spec() })).toMatchObject({
      ok: false, code: "not-permitted" });
    expect(await c.createCampaign(r.host.capabilities.worker, CLIENT,
      { idempotencyKey: "x", spec: spec() })).toMatchObject({
      code: "invalid-input" });
    const none = await ready({}, 4, aud(), false);
    expect(await none.make(7)).toMatchObject({ ok: false,
      code: "not-linked" });
    expect(none.h.calls).toHaveLength(0);
  });
});

describe("what is refused before a campaign is made", () => {
  const refuses = async (s: any, o: Opts = {}, a?: object) => {
    const { h, make } = await ready(o, 4, a);
    const x: any = await make(8, s);
    expect(x.ok).toBe(false);
    expect(writes(h)).toEqual([]);
    return x;
  };
  const t = (x: object) => aud({ targeting: { locations: ["Dubai"],
    languages: [], interests: [], ...x } });
  it("a budget or total above the caller's limit", async () => {
    expect((await refuses(spec({ limit: "40.00" }))).message)
      .toContain("above the limit");
    expect((await refuses(spec({ limit: "250.00" }))).code)
      .toBe("invalid-input");
  });
  it("a funding instrument not in dirhams, or too small", async () => {
    expect((await refuses(spec(), { currency: "USD" })).message)
      .toContain("plans are in AED");
    expect((await refuses(spec(), { credit: "100000000" })).message)
      .toContain("credit limit");
  });
  it("a creative with no Post, and an unmapped objective", async () => {
    expect((await refuses(spec({ tweets: { [CR1]: "9001" } }))).message)
      .toContain("its Post");
    expect((await refuses(spec({}, { objective: "sales" }))).code)
      .toBe("invalid-input");
  });
  it("bidding X does not offer for the objective", async () => {
    expect((await refuses(spec({}, { objective: "awareness", bidding: {
      strategy: "bid-cap", cap: "1.00" } }))).message).toContain("REACH");
    expect((await refuses(spec({}, { bidding: { strategy: "manual" } })))
      .code).toBe("invalid-input");
  });
  it("an age range, interests, a place X cannot find", async () => {
    expect((await refuses(spec(), {}, t({ ageMin: 21 }))).message)
      .toContain("age");
    expect((await refuses(spec(), {}, t({ interests: ["Bakeries"] })))
      .message).toContain("interest");
    expect((await refuses(spec(), {}, t({ locations: ["Riyadh"] })))
      .message).toContain("not a place");
  });
  it("a plan for another platform or client", async () => {
    const other = spec(); other.platform.platform = "meta-ads";
    expect((await refuses(other)).code).toBe("operation-not-offered");
    const x = spec(); x.client = "someone-else";
    expect((await refuses(x)).code).toBe("client-mismatch");
  });
});

describe("a campaign X says is live", () => {
  it("is paused again and refused", async () => {
    const { h, make } = await ready({ live: true });
    const x: any = await make(9);
    expect(x).toMatchObject({ ok: false, code: "platform-error" });
    expect(x.message).toContain("not paused");
    expect(writes(h)).toEqual(["POST campaigns", "PUT campaigns/c1"]);
    expect(h.calls[1]!.form).toEqual({ entity_status: "PAUSED" });
  });
});

describe("lowering, starting and pausing", () => {
  const made = async (o: Opts = {}, phase: number | null = 4) => {
    const x = await ready(o, phase);
    const a: any = await x.make(10);
    await x.r.host.ports.store.create(CLIENT, "platform-campaign",
      a.campaign);
    return { ...x, id: a.campaign.id as string, n: x.h.calls.length };
  };
  type M = Awaited<ReturnType<typeof made>>;
  const upd = (x: M, key: number, s: any) => x.c.updateCampaign(x.w,
    CLIENT, { idempotencyKey: KEY(key), campaignId: x.id, spec: s });
  const sw = (x: M, m: string, key: number) => x.c[m](x.w, CLIENT,
    { idempotencyKey: KEY(key), campaignId: x.id });

  it("a lower budget and total are sent", async () => {
    const x = await made();
    const r = await upd(x, 11, spec({}, { budget: { amount: "30.00",
      per: "day" }, total: "200.00" }));
    expect(r).toMatchObject({ ok: true, campaign: { total: "200.00" } });
    expect(x.h.calls.at(-1)).toMatchObject({ method: "PUT", path:
      "campaigns/c1", form: { daily_budget_amount_local_micro:
      "30000000", total_budget_amount_local_micro: "200000000" } });
  });
  it("a higher budget or total is refused, nothing sent", async () => {
    const x = await made();
    expect(await upd(x, 12, spec({}, { budget: { amount: "60.00",
      per: "day" } }))).toMatchObject({ ok: false, code:
      "invalid-input" });
    expect(await upd(x, 13, spec({}, { total: "400.00" }))).toMatchObject(
      { ok: false, code: "invalid-input" });
    expect(x.h.calls).toHaveLength(x.n);
  });
  it("the kind of budget cannot change", async () => {
    const x = await made();
    expect(await upd(x, 14, spec({}, { budget: { amount: "100.00",
      per: "lifetime" } }))).toMatchObject({ ok: false,
      message: expect.stringContaining("kind of budget") });
  });
  it("starting waits for phase 4; nothing is sent before", async () => {
    for (const phase of [null, 3]) {
      const x = await made({}, phase);
      expect(await sw(x, "activate", 15)).toMatchObject({ ok: false,
        code: "not-permitted" });
      expect(x.h.calls).toHaveLength(x.n);
    }
  });
  it("starting takes the line items, then the campaign", async () => {
    const x = await made({ running: ["l1", "l2"] });
    const r: any = await sw(x, "activate", 16);
    expect(r).toMatchObject({ ok: true, campaign: { state: "active" } });
    expect(x.h.calls.slice(x.n).map((c) => c.path)).toEqual([
      "line_items/l1", "line_items/l2", "campaigns/c1"]);
    expect(x.h.calls.slice(x.n).every((c) => c.form.entity_status
      === "ACTIVE")).toBe(true);
  });
  it("pausing needs no phase and takes the campaign first", async () => {
    const x = await made({ running: ["l1", "l2"] }, null);
    const r: any = await sw(x, "pause", 17);
    expect(r).toMatchObject({ ok: true, campaign: { state: "paused" } });
    expect(x.h.calls.slice(x.n).map((c) => c.path)).toEqual([
      "campaigns/c1", "line_items/l1", "line_items/l2"]);
  });
  it("an unknown campaign is not found, nothing sent", async () => {
    const x = await made();
    expect(await x.c.pause(x.w, CLIENT, { idempotencyKey: KEY(18),
      campaignId: "7d0a0000-0000-4000-8000-0000000000ff" }))
      .toMatchObject({ ok: false, code: "not-found" });
    expect(x.h.calls).toHaveLength(x.n);
  });
});

describe("what is not offered", () => {
  it("a raised total, an account limit, an audience", async () => {
    const { w, c } = await ready();
    for (const m of ["raiseTotal", "setAccountLimit", "createAudience"]) {
      expect(await c[m](w, CLIENT, { idempotencyKey: KEY(20) }))
        .toMatchObject({ ok: false, code: "operation-not-offered" });
    }
  });
});
