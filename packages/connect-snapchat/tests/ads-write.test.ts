// The campaign writer, against a scripted Snapchat: nothing live is
// called. A plan is made paused and within its limit, or refused in
// words; a repeat with the key touches nothing.
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  at, CLIENT, json, link, rig, text, me, type Handler,
} from "./kit";

const ACCT = randomUUID(), CAMP = randomUUID();
const SPEC = "7d0a0000-0000-4000-8000-0000000000e1";
const AUD = "7d0a0000-0000-4000-8000-0000000000a1";
const AUD2 = "7d0a0000-0000-4000-8000-0000000000a2";
const CR = "7d0a0000-0000-4000-8000-0000000000c1";
const KEY = (n: number) => `snap-key-${String(n).padStart(8, "0")}`;
const aud = (id = AUD, over: object = {}) => ({ id, client: CLIENT,
  platform: "snapchat-ads", name: `UAE ${id.slice(-2)}`, source: "targeting",
  targeting: { locations: ["AE"], languages: ["en"], interests: [],
    ageMin: 21, ageMax: 55 }, settings: {}, ...over });
const spec = (settings: object = {}, common: object = {},
  platform = "snapchat-ads"): any => ({ id: SPEC, client: CLIENT,
  period: "2026-12-01-31d", statusAtCreation: "paused", common: {
    objective: "awareness", budget: { amount: "50.00", per: "day" },
    total: "300.00", schedule: { start: "2026-12-10T08:00:00.000Z",
      end: "2026-12-17T08:00:00.000Z" }, audiences: [AUD],
    placements: ["feed"], bidding: { strategy: "lowest-cost" },
    creative: [CR], tracking: { utm: {} }, ...common },
  platform: { platform, settings: { adAccount: ACCT, limit: "500.00",
    ...settings } } });

type Opts = { status?: string; made?: string; sub?: string;
  squadFails?: boolean };
/** A Snapchat that reads the account and makes campaigns and squads. */
function snap(o: Opts = {}) {
  const posts: { path: string; body: any; auth: string }[] = [];
  const hs: Handler[] = [me,
    at("GET", `/v1/adaccounts/${ACCT}`, () => json(200, {
      request_status: "SUCCESS", adaccounts: [{ sub_request_status:
        "SUCCESS", adaccount: { id: ACCT, currency: "AED",
          status: o.status ?? "ACTIVE" } }] })),
    at("POST", /\/adaccounts\/[^/]+\/campaigns$/, (u, r) => {
      posts.push({ path: u.pathname, body: JSON.parse(text(r)),
        auth: r.headers.authorization! });
      return json(200, { request_status: "SUCCESS", campaigns: [{
        sub_request_status: o.sub ?? "SUCCESS", ...(o.sub ? {
          sub_request_error_reason: "bad budget" } : {}),
        campaign: { id: CAMP, status: o.made ?? "PAUSED" } }] });
    }),
    at("POST", /\/campaigns\/[^/]+\/adsquads$/, (u, r) => {
      posts.push({ path: u.pathname, body: JSON.parse(text(r)),
        auth: r.headers.authorization! });
      if (o.squadFails) throw new Error("connection reset");
      return json(200, { request_status: "SUCCESS", adsquads: [{
        sub_request_status: "SUCCESS", adsquad: { id: randomUUID(),
          status: o.made ?? "PAUSED" } }] });
    })];
  return { hs, posts };
}

async function ready(o: Opts = {}, auds = [aud()]) {
  const s = snap(o), r = rig(s.hs);
  await link(r);
  for (const a of auds) await r.host.ports.store.create(CLIENT,
    "audience-spec", a as never);
  return { r, s, w: r.host.capabilities.worker };
}
const run = (x: Awaited<ReturnType<typeof ready>>, n: number,
  sp: unknown = spec()) => x.r.connector.createCampaign(x.w, CLIENT,
  { idempotencyKey: KEY(n), spec: sp } as never) as Promise<any>;
const none = (x: Awaited<ReturnType<typeof ready>>) =>
  expect(x.s.posts).toHaveLength(0);

describe("a campaign from a plan", () => {
  it("an answer it cannot read is not asked for twice", async () => {
    let sent = 0;
    const x = await ready();
    const s = snap();
    const r = rig([at("POST", /\/adaccounts\/[^/]+\/campaigns$/, () => {
      sent += 1;
      return { status: 200, headers: {},
        body: new TextEncoder().encode("<html>") };
    }), ...s.hs]);
    await link(r);
    await r.host.ports.store.create(CLIENT, "audience-spec", aud() as never);
    const make = () => run({ ...x, r, w: r.host.capabilities.worker }, 90);
    expect((await make()).ok).toBe(false);
    expect((await make()).message).toContain("outcome unknown");
    expect(sent).toBe(1);
  });
  it("is made paused: a campaign, then a squad each", async () => {
    const x = await ready();
    const a = await run(x, 1);
    expect(a).toMatchObject({ ok: true, replayed: false, campaign: {
      state: "paused", platform: "snapchat-ads", totalEnforced: true,
      total: "300.00", platformCampaignIdData: CAMP },
    snapchat: { adSquads: [expect.any(String)], currency: "AED",
      adsNotMade: [CR] } });
    const [c, q] = x.s.posts;
    expect(c!.path).toBe(`/v1/adaccounts/${ACCT}/campaigns`);
    expect(q!.path).toBe(`/v1/campaigns/${CAMP}/adsquads`);
    for (const p of x.s.posts) {
      const row = Object.values(p.body)[0] as any[];
      expect(row[0].status).toBe("PAUSED");
      expect(p.auth).toBe(`Bearer ${x.r.token}`);
    }
    expect(JSON.stringify(x.s.posts)).not.toContain("ACTIVE");
  });
  it("counts money in micro-currency and never above the plan",
    async () => {
      const x = await ready({}, [aud(), aud(AUD2)]);
      await run(x, 2, spec({}, { audiences: [AUD, AUD2],
        budget: { amount: "50.01", per: "day" } }));
      const camp = x.s.posts[0]!.body.campaigns[0];
      expect(camp).toMatchObject({ lifetime_spend_cap_micro: 300_000_000,
        daily_budget_micro: 50_010_000, objective_v2_properties: {
          objective_v2_type: "AWARENESS_AND_ENGAGEMENT" },
        start_time: "2026-12-10T08:00:00.000Z" });
      const squads = x.s.posts.slice(1).map((p) => p.body.adsquads[0]);
      expect(squads.map((q) => q.daily_budget_micro)).toEqual(
        [25_005_000, 25_005_000]);
      expect(squads[0]).toMatchObject({ type: "SNAP_ADS",
        bid_strategy: "AUTO_BID", optimization_goal: "IMPRESSIONS",
        delivery_constraint: "DAILY_BUDGET", targeting: { geos: [{
          country_code: "ae" }], demographics: [{ min_age: "21",
          max_age: "55", languages: ["en"] }] } });
    });
  it("splits a budget that does not divide, rounding down", async () => {
    const x = await ready({}, [aud(), aud(AUD2),
      aud("7d0a0000-0000-4000-8000-0000000000a3")]);
    await run(x, 3, spec({}, { budget: { amount: "50.00", per: "day" },
      audiences: [AUD, AUD2, "7d0a0000-0000-4000-8000-0000000000a3"] }));
    const sum = x.s.posts.slice(1).reduce((n, p) =>
      n + p.body.adsquads[0].daily_budget_micro, 0);
    expect(sum).toBeLessThanOrEqual(50_000_000);
  });
  it("a lifetime budget goes to the squads as lifetime budgets",
    async () => {
      const x = await ready();
      await run(x, 4, spec({}, { budget: { amount: "120.00",
        per: "lifetime" } }));
      expect(x.s.posts[0]!.body.campaigns[0]).not.toHaveProperty(
        "daily_budget_micro");
      expect(x.s.posts[1]!.body.adsquads[0]).toMatchObject({
        delivery_constraint: "LIFETIME_BUDGET",
        lifetime_budget_micro: 120_000_000 });
    });
  it("a bid cap is sent as the squad's maximum bid", async () => {
    const x = await ready();
    await run(x, 5, spec({}, { bidding: { strategy: "bid-cap",
      cap: "2.50" } }));
    expect(x.s.posts[1]!.body.adsquads[0]).toMatchObject({
      bid_strategy: "LOWEST_COST_WITH_MAX_BID", bid_micro: 2_500_000 });
  });
  it("a repeat with the key touches nothing", async () => {
    const x = await ready();
    const a = await run(x, 6), n = x.s.posts.length, calls = x.r.seen.length;
    const b = await run(x, 6);
    expect(b).toMatchObject({ ok: true, replayed: true });
    expect(b.campaign).toEqual(a.campaign);
    expect(x.s.posts).toHaveLength(n);
    expect(x.r.seen).toHaveLength(calls);
  });
  it("the same key for another plan is refused", async () => {
    const x = await ready();
    await run(x, 7);
    expect(await run(x, 7, spec({}, { total: "310.00" }))).toMatchObject({
      ok: false, code: "idempotency-conflict" });
  });
});

describe("refused before any request", () => {
  const cases: [string, unknown, string][] = [
    ["a budget above the caller's limit", spec({ limit: "40.00" }),
      "invalid-input"],
    ["a total above the caller's limit", spec({ limit: "250.00" }),
      "invalid-input"],
    ["an objective needing a pixel", spec({}, { objective: "sales" }),
      "operation-not-offered"],
    ["manual bidding", spec({}, { bidding: { strategy: "manual" } }),
      "operation-not-offered"],
    ["a cap strategy without a cap", spec({}, { bidding: {
      strategy: "cost-cap" } }), "invalid-input"],
    ["another platform", spec({}, {}, "meta-ads"),
      "operation-not-offered"],
    ["another client", { ...spec(), client: "other-client" },
      "client-mismatch"],
    ["an account that is not an id", spec({ adAccount: "act_1" }),
      "invalid-input"],
    ["a setting that moves money", spec({ budget: "1.00" }),
      "invalid-input"],
    ["a plan that starts active", { ...spec(), statusAtCreation: "active" },
      "invalid-input"],
  ];
  for (const [why, plan, code] of cases) {
    it(`${why}`, async () => {
      const x = await ready();
      expect(await run(x, 8, plan)).toMatchObject({ ok: false, code });
      none(x);
      expect(x.r.seen.filter((q) => q.method !== "GET")).toHaveLength(0);
    });
  }
  it("a place outside the UAE", async () => {
    const x = await ready({}, [aud(AUD, { targeting: { locations: ["US"],
      languages: [], interests: [] } })]);
    expect(await run(x, 9)).toMatchObject({ ok: false,
      code: "operation-not-offered" });
    none(x);
  });
  it("an interest, which needs a Snap segment id", async () => {
    const x = await ready({}, [aud(AUD, { targeting: { locations: ["AE"],
      languages: [], interests: ["Bakeries"] } })]);
    expect(await run(x, 10)).toMatchObject({ ok: false,
      code: "operation-not-offered" });
  });
  it("an audience not in the store", async () => {
    const x = await ready({}, []);
    expect(await run(x, 11)).toMatchObject({ ok: false,
      code: "not-found" });
  });
  it("a caller without the worker capability, and a bad key", async () => {
    const x = await ready();
    const c = x.r.connector.createCampaign as any;
    expect(await c({}, CLIENT, { idempotencyKey: KEY(12), spec: spec() }))
      .toMatchObject({ ok: false, code: "not-permitted" });
    expect(await c(x.w, CLIENT, { idempotencyKey: "x", spec: spec() }))
      .toMatchObject({ ok: false, code: "invalid-input" });
    none(x);
  });
});

describe("what Snapchat says", () => {
  it("an ad account that is not active stops before any write",
    async () => {
      const x = await ready({ status: "DISABLED" });
      expect(await run(x, 13)).toMatchObject({ ok: false,
        code: "invalid-input" });
      none(x);
    });
  it("a campaign that comes back not paused is refused", async () => {
    const x = await ready({ made: "ACTIVE" });
    const a = await run(x, 14);
    expect(a).toMatchObject({ ok: false, code: "platform-error" });
    expect(a.message).toContain("not paused");
    expect(x.s.posts).toHaveLength(1);
  });
  it("a refused item is Snapchat's own words, final", async () => {
    const x = await ready({ sub: "ERROR" });
    const a = await run(x, 15);
    expect(a).toMatchObject({ ok: false, code: "platform-error" });
    expect(a.message).toContain("Snapchat said: bad budget");
  });
  it("a dropped squad call is not repeated blindly", async () => {
    const x = await ready({ squadFails: true });
    const a = await run(x, 16);
    expect(a).toMatchObject({ ok: false, code: "platform-error" });
    expect(a.message).toContain("no answer");
    const n = x.s.posts.length;
    const b = await run(x, 16);
    expect(b.message).toContain("outcome unknown");
    expect(x.s.posts).toHaveLength(n);
  });
  it("the token never appears in a request address or a message",
    async () => {
      const x = await ready({ sub: "ERROR" });
      const a = await run(x, 17);
      expect(JSON.stringify(a)).not.toContain(x.r.token);
      for (const q of x.r.seen) expect(q.url).not.toContain(x.r.token);
    });
});

describe("what stays refused", () => {
  it("updating a campaign is not offered", async () => {
    const x = await ready();
    const u = x.r.connector.updateCampaign as any;
    expect(await u(x.w, CLIENT, { idempotencyKey: KEY(18),
      campaignId: SPEC, spec: spec() })).toMatchObject({ ok: false,
      code: "operation-not-offered" });
  });
});
