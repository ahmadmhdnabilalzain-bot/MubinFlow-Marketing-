// The campaign writer, against a scripted LinkedIn: nothing live is
// called. A plan is made paused and within its limit, or refused in
// words; a repeat with the key touches nothing.
import { describe, expect, it } from "vitest";
import {
  at, CLIENT, dec, empty, healthy, json, link, rig, type Handler,
} from "./kit";

const ACCT = "512352200", GROUP = "635137195", CAMP = "700000001";
const GEO = "urn:li:geo:104305776";
const SPEC = "7d0a0000-0000-4000-8000-0000000000e1";
const AUD = "7d0a0000-0000-4000-8000-0000000000a1";
const AUD2 = "7d0a0000-0000-4000-8000-0000000000a2";
const AUD3 = "7d0a0000-0000-4000-8000-0000000000a3";
const CR = "7d0a0000-0000-4000-8000-0000000000c1";
const KEY = (n: number) => `li-key-${String(n).padStart(8, "0")}`;
const aud = (id = AUD, over: object = {}) => ({ id, client: CLIENT,
  platform: "linkedin-ads", name: `UAE ${id.slice(-2)}`,
  source: "targeting", targeting: { locations: ["AE"], languages: [],
    interests: [] }, settings: {}, ...over });
const spec = (settings: object = {}, common: object = {},
  platform = "linkedin-ads"): any => ({ id: SPEC, client: CLIENT,
  period: "2026-12-01-31d", statusAtCreation: "paused", common: {
    objective: "awareness", budget: { amount: "50.00", per: "day" },
    total: "300.00", schedule: { start: "2026-12-10T08:00:00.000Z",
      end: "2026-12-17T08:00:00.000Z" }, audiences: [AUD],
    placements: ["feed"], bidding: { strategy: "lowest-cost" },
    creative: [CR], tracking: { utm: {} }, ...common },
  platform: { platform, settings: { adAccount: ACCT, limit: "500.00",
    uaeGeo: GEO, ...settings } } });

type Opts = { status?: string; group?: string; camp?: string;
  noId?: boolean; failOn?: number };
/** A LinkedIn that reads the account and makes groups and campaigns. */
function li(o: Opts = {}) {
  const posts: { path: string; body: any; headers: any }[] = [];
  const hs: Handler[] = [...healthy(),
    at("GET", `adAccounts/${ACCT}`, () => json(200, { currency: "AED",
      status: o.status ?? "ACTIVE", type: "BUSINESS" })),
    at("POST", `adAccounts/${ACCT}/adCampaignGroups`, (_u, r) => {
      posts.push({ path: "group", body: JSON.parse(dec(r.body)),
        headers: r.headers });
      return empty(201, o.noId ? {} : { "x-restli-id": GROUP });
    }),
    at("POST", `adAccounts/${ACCT}/adCampaigns`, (_u, r) => {
      posts.push({ path: "campaign", body: JSON.parse(dec(r.body)),
        headers: r.headers });
      if (o.failOn === posts.length) return json(503, { message: "down" });
      return empty(201, { "x-restli-id": String(Number(CAMP)
        + posts.length) });
    }),
    at("GET", `adAccounts/${ACCT}/adCampaignGroups/${GROUP}`, () =>
      json(200, { id: Number(GROUP), status: o.group ?? "DRAFT" })),
    at("GET", /^adAccounts\/\d+\/adCampaigns\/\d+$/, () =>
      json(200, { status: o.camp ?? "PAUSED" }))];
  return { hs, posts };
}

async function ready(o: Opts = {}, auds = [aud()]) {
  const s = li(o), r = rig(s.hs);
  await link(r);
  for (const a of auds) await r.host.ports.store.create(CLIENT,
    "audience-spec", a as never);
  return { r, s, w: r.host.capabilities.worker };
}
type X = Awaited<ReturnType<typeof ready>>;
const run = (x: X, n: number, sp: unknown = spec()) =>
  x.r.connector.createCampaign(x.w, CLIENT, { idempotencyKey: KEY(n),
    spec: sp } as never) as Promise<any>;
const writes = (x: X) => x.r.seen.filter((q) => q.method === "POST"
  && q.url.includes("/adAccounts/")).length;

describe("a campaign from a plan", () => {
  it("is made paused: a group, then a campaign each, each read back",
    async () => {
      const x = await ready();
      const a = await run(x, 1);
      expect(a).toMatchObject({ ok: true, replayed: false, campaign: {
        state: "paused", platform: "linkedin-ads", totalEnforced: true,
        total: "300.00", platformCampaignIdData: GROUP },
      linkedin: { campaignGroup: GROUP, currency: "AED",
        campaigns: [expect.any(String)], adsNotMade: [CR] } });
      const calls = x.r.seen.filter((q) => q.url.includes("adAccounts"))
        .map((q) => `${q.method} ${new URL(q.url).pathname
          .replace("/rest/", "")}`);
      expect(calls.slice(0, 3)).toEqual([`GET adAccounts/${ACCT}`,
        `POST adAccounts/${ACCT}/adCampaignGroups`,
        `GET adAccounts/${ACCT}/adCampaignGroups/${GROUP}`]);
      expect(x.s.posts.map((p) => p.body.status)).toEqual(["DRAFT",
        "PAUSED"]);
      for (const p of x.s.posts) {
        expect(p.headers.authorization).toBe(`Bearer ${x.r.token}`);
        expect(p.headers["x-restli-protocol-version"]).toBe("2.0.0");
        expect(p.headers["linkedin-version"]).toMatch(/^\d{6}$/);
      }
      expect(JSON.stringify(x.s.posts)).not.toContain("ACTIVE");
    });
  it("counts the total as the group's budget and times in ms", async () => {
    const x = await ready();
    await run(x, 2);
    const [g, c] = x.s.posts.map((p) => p.body);
    expect(g).toMatchObject({ account: `urn:li:sponsoredAccount:${ACCT}`,
      totalBudget: { amount: "300.00", currencyCode: "AED" },
      runSchedule: { start: Date.parse("2026-12-10T08:00:00.000Z"),
        end: Date.parse("2026-12-17T08:00:00.000Z") } });
    expect(c).toMatchObject({ campaignGroup:
      `urn:li:sponsoredCampaignGroup:${GROUP}`, type: "SPONSORED_UPDATES",
    objectiveType: "BRAND_AWARENESS", optimizationTargetType:
      "MAX_IMPRESSION", costType: "CPM", dailyBudget: { amount: "50.00",
      currencyCode: "AED" }, locale: { country: "AE", language: "en" },
    audienceExpansionEnabled: false, targetingCriteria: { include: {
      and: [{ or: { "urn:li:adTargetingFacet:locations": [GEO] } }] } } });
  });
  it("splits a budget over the audiences, rounding down", async () => {
    const x = await ready({}, [aud(), aud(AUD2), aud(AUD3)]);
    await run(x, 3, spec({}, { audiences: [AUD, AUD2, AUD3] }));
    const days = x.s.posts.slice(1).map((p) => p.body.dailyBudget.amount);
    expect(days).toEqual(["16.66", "16.66", "16.66"]);
  });
  it("a lifetime budget goes to the campaigns as total budgets",
    async () => {
      const x = await ready();
      await run(x, 4, spec({}, { budget: { amount: "120.00",
        per: "lifetime" }, objective: "traffic" }));
      expect(x.s.posts[1]!.body).toMatchObject({ totalBudget: {
        amount: "120.00", currencyCode: "AED" }, objectiveType:
        "WEBSITE_VISIT", optimizationTargetType: "MAX_CLICK" });
      expect(x.s.posts[1]!.body).not.toHaveProperty("dailyBudget");
    });
  it("a repeat with the key touches nothing", async () => {
    const x = await ready();
    const a = await run(x, 5), calls = x.r.seen.length;
    const b = await run(x, 5);
    expect(b).toMatchObject({ ok: true, replayed: true });
    expect(b.campaign).toEqual(a.campaign);
    expect(x.r.seen).toHaveLength(calls);
  });
  it("the same key for another plan is refused", async () => {
    const x = await ready();
    await run(x, 6);
    expect(await run(x, 6, spec({}, { total: "310.00" }))).toMatchObject({
      ok: false, code: "idempotency-conflict" });
  });
});

describe("refused before any request", () => {
  const cases: [string, unknown, string][] = [
    ["a budget above the caller's limit", spec({ limit: "40.00" }),
      "invalid-input"],
    ["a total above the caller's limit", spec({ limit: "250.00" }),
      "invalid-input"],
    ["an objective needing a form", spec({}, { objective: "leads" }),
      "operation-not-offered"],
    ["a bid cap", spec({}, { bidding: { strategy: "bid-cap",
      cap: "2.00" } }), "operation-not-offered"],
    ["another platform", spec({}, {}, "meta-ads"), "operation-not-offered"],
    ["another client", { ...spec(), client: "other-client" },
      "client-mismatch"],
    ["an account that is not a number", spec({ adAccount: "act_1" }),
      "invalid-input"],
    ["no place URN", spec({ uaeGeo: "uae" }), "invalid-input"],
    ["a setting that moves money", spec({ total: "1.00" }),
      "invalid-input"],
    ["a plan that starts active", { ...spec(), statusAtCreation: "active" },
      "invalid-input"],
  ];
  for (const [why, plan, code] of cases) {
    it(`${why}`, async () => {
      const x = await ready();
      expect(await run(x, 7, plan)).toMatchObject({ ok: false, code });
      expect(writes(x)).toBe(0);
      expect(x.s.posts).toHaveLength(0);
    });
  }
  const audiences: [string, object][] = [
    ["a place outside the UAE", { locations: ["US"], languages: [],
      interests: [] }],
    ["an age range", { locations: ["AE"], languages: [], interests: [],
      ageMin: 25 }],
    ["an interest", { locations: ["AE"], languages: [],
      interests: ["Bakeries"] }],
    ["a language", { locations: ["AE"], languages: ["ar"],
      interests: [] }],
  ];
  for (const [why, targeting] of audiences) {
    it(`an audience with ${why}`, async () => {
      const x = await ready({}, [aud(AUD, { targeting })]);
      expect(await run(x, 8)).toMatchObject({ ok: false,
        code: "operation-not-offered" });
      expect(x.s.posts).toHaveLength(0);
    });
  }
  it("a customer list audience", async () => {
    const x = await ready({}, [aud(AUD, { source: "lookalike" })]);
    expect(await run(x, 9)).toMatchObject({ ok: false,
      code: "operation-not-offered" });
  });
  it("an audience not in the store", async () => {
    const x = await ready({}, []);
    expect(await run(x, 10)).toMatchObject({ ok: false,
      code: "not-found" });
  });
  it("a caller without the worker capability, and a bad key", async () => {
    const x = await ready();
    const c = x.r.connector.createCampaign as any;
    expect(await c({}, CLIENT, { idempotencyKey: KEY(11), spec: spec() }))
      .toMatchObject({ ok: false, code: "not-permitted" });
    expect(await c(x.w, CLIENT, { idempotencyKey: "x", spec: spec() }))
      .toMatchObject({ ok: false, code: "invalid-input" });
    expect(x.s.posts).toHaveLength(0);
  });
});

describe("what LinkedIn says", () => {
  it("an ad account that is not active stops before any write",
    async () => {
      const x = await ready({ status: "CANCELED" });
      expect(await run(x, 12)).toMatchObject({ ok: false,
        code: "invalid-input" });
      expect(x.s.posts).toHaveLength(0);
    });
  it("a group that reads back active is refused, no campaign made",
    async () => {
      const x = await ready({ group: "ACTIVE" });
      const a = await run(x, 13);
      expect(a).toMatchObject({ ok: false, code: "platform-error" });
      expect(a.message).toContain("not paused");
      expect(x.s.posts.map((p) => p.path)).toEqual(["group"]);
    });
  it("a campaign that reads back active is refused", async () => {
    const x = await ready({ camp: "ACTIVE" });
    const a = await run(x, 14);
    expect(a).toMatchObject({ ok: false, code: "platform-error" });
    expect(a.message).toContain("LinkedIn said");
  });
  it("no id in the answer is refused", async () => {
    const x = await ready({ noId: true });
    expect(await run(x, 15)).toMatchObject({ ok: false,
      code: "platform-error" });
  });
  it("a server error on a write is not repeated blindly", async () => {
    const x = await ready({ failOn: 2 });
    const a = await run(x, 16);
    expect(a).toMatchObject({ ok: false, code: "platform-error" });
    const n = x.s.posts.length;
    const b = await run(x, 16);
    expect(b.message).toContain("outcome unknown");
    expect(x.s.posts).toHaveLength(n);
  });
  it("the token never appears in an address or a message", async () => {
    const x = await ready({ status: "CANCELED" });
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
