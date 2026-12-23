// The campaign writer, against a recorded TikTok door: nothing live is
// called. It checks what is sent (always disabled, never past the
// limit), what is refused with no request at all, and a repeat.
import { describe, expect, it } from "vitest";
import {
  at, CLIENT, json, rig, adsSignedIn, signedIn, tokens, user, type Handler,
} from "./kit";

const ADV = "7001234567890123456", V13 = "/open_api/v1.3";
const SPEC = "7d0a0000-0000-4000-8000-0000000000e1";
const AUD = "7d0a0000-0000-4000-8000-000000000001";
const CR1 = "7d0a0000-0000-4000-8000-0000000000c1";
const CR2 = "7d0a0000-0000-4000-8000-0000000000c2";
const KEY = (n: number) => `tt-key-${String(n).padStart(8, "0")}`;
const done = (data: object) => json(200, { code: 0, message: "OK", data });

type Posted = { path: string; body: any; url: string;
  token?: string | undefined };
/** The recorded door; `fail` may answer a create in its place. */
function door(o: { status?: string; fail?: (p: string, n: number) =>
  ReturnType<typeof json> | undefined } = {}) {
  const posts: Posted[] = [], gets: string[] = [];
  let n = 0;
  const create = (p: string, field: string): Handler => at("POST",
    `${V13}/smart_plus/${p}/create/`, (r, u, body) => {
      posts.push({ path: u.pathname, body, url: r.url,
        token: r.headers["access-token"] });
      const f = o.fail?.(p, posts.length);
      return f ?? done({ [field]: `70436261606469${46800 + ++n}` });
    });
  const info = at("GET", `${V13}/advertiser/info/`, (_r, u) => {
    gets.push(u.search);
    return done({ list: [{ advertiser_id: ADV, currency: "AED",
      status: o.status ?? "STATUS_ENABLE" }] });
  });
  return { posts, gets, handlers: [info, create("campaign", "campaign_id"),
    create("adgroup", "adgroup_id"), create("ad", "smart_plus_ad_id")] };
}

const aud = (over: object = {}) => ({ id: AUD, client: CLIENT,
  platform: "tiktok", name: "Dubai bakery lovers", source: "targeting",
  targeting: { locations: ["AE"], languages: ["ar"], interests: [],
    ageMin: 21, ageMax: 40 }, settings: {}, ...over });

const spec = (settings: object = {}, common: object = {}): any => ({
  id: SPEC, client: CLIENT, period: "2026-12-01-31d",
  statusAtCreation: "paused", common: { objective: "sales",
    budget: { amount: "50.00", per: "day" }, total: "400.00",
    schedule: { start: "2026-12-10T08:00:00.000Z",
      end: "2026-12-17T08:00:00.000Z" }, audiences: [AUD],
    placements: ["feed"], bidding: { strategy: "lowest-cost" },
    creative: [CR1, CR2], tracking: { pixel: "CPIXEL001",
      conversion: "SHOPPING", utm: {} }, ...common },
  platform: { platform: "tiktok-ads", settings: { limit: "500.00",
    advertiserId: ADV, locationIds: ["290557"], posts: { [CR1]:
      "7100000000000000001", [CR2]: "7100000000000000002" },
    identityType: "TT_USER", identityId: "id-demo-bakery",
    landingUrl: "https://bakery.example.ae/eid", adText: ["Fresh daily"],
    callToAction: "SHOP_NOW", ...settings } } });

async function ready(d = door(), a: object | null = aud()) {
  const r = await rig([tokens().h, user(), ...d.handlers]);
  await signedIn(r);
  r.business.advertisers = [ADV];
  await adsSignedIn(r, ADV);
  if (a) await r.host.ports.store.create(CLIENT, "audience-spec", a);
  return { r, d, w: r.host.capabilities.worker };
}
const make = (x: Awaited<ReturnType<typeof ready>>, s: any, k = 1) =>
  x.r.connector.createCampaign(x.w, CLIENT, { idempotencyKey: KEY(k),
    spec: s }) as Promise<any>;

describe("a campaign from a plan", () => {
  it("is made disabled: campaign, one group, one ad", async () => {
    const x = await ready();
    const a = await make(x, spec());
    expect(a.tiktok.widened[0]).toContain("widened to 18 to 44");
    expect(a).toMatchObject({ ok: true, replayed: false, campaign: {
      state: "paused", platform: "tiktok-ads", total: "400.00",
      totalEnforced: false, platformCampaignIdData: "7043626160646946801" },
    tiktok: { currency: "AED", adGroups: ["7043626160646946802"],
      ads: ["7043626160646946803"] } });
    expect(x.d.posts.map((p) => p.path.replace(V13, ""))).toEqual([
      "/smart_plus/campaign/create/", "/smart_plus/adgroup/create/",
      "/smart_plus/ad/create/"]);
    for (const p of x.d.posts) {
      expect(p.body.operation_status).toBe("DISABLE");
      expect(p.body.advertiser_id).toBe(ADV);
      expect(p.token).toMatch(/^ads-/);
      expect(p.url).not.toContain(p.token!);
    }
  });
  it("sends the money, schedule and targeting as planned", async () => {
    const x = await ready();
    await make(x, spec());
    const [c, g, ad] = x.d.posts.map((p) => p.body);
    expect(c).toMatchObject({ objective_type: "WEB_CONVERSIONS",
      sales_destination: "WEBSITE", budget_optimize_on: true,
      budget_mode: "BUDGET_MODE_DAY", budget: 50 });
    expect(g).toMatchObject({ campaign_id: "7043626160646946801",
      promotion_type: "WEBSITE", optimization_goal: "CONVERT",
      pixel_id: "CPIXEL001", optimization_event: "SHOPPING",
      bid_type: "BID_TYPE_NO_BID", billing_event: "OCPM",
      schedule_type: "SCHEDULE_START_END",
      schedule_start_time: "2026-12-10 08:00:00",
      schedule_end_time: "2026-12-17 08:00:00",
      targeting_spec: { location_ids: ["290557"], languages: ["ar"],
        targeting_optimization_mode: "MANUAL",
        age_groups: ["AGE_18_24", "AGE_25_34", "AGE_35_44"] } });
    expect(ad.creative_list).toHaveLength(2);
    expect(ad.creative_list[0].creative_info).toMatchObject({
      ad_format: "SINGLE_VIDEO", tiktok_item_id: "7100000000000000001",
      identity_type: "TT_USER" });
    expect(ad.landing_page_url_list).toEqual([{ landing_page_url:
      "https://bakery.example.ae/eid" }]);
  });
  it("a lifetime budget is enforced, a daily one is not", async () => {
    const x = await ready();
    const a = await make(x, spec({}, { budget: { amount: "300.00",
      per: "lifetime" } }));
    expect(a.campaign.totalEnforced).toBe(true);
    expect(x.d.posts[0]!.body).toMatchObject({ budget: 300,
      budget_mode: "BUDGET_MODE_TOTAL" });
  });
  it("leads use the instant form; a cost cap is a bid", async () => {
    const x = await ready();
    const s = spec({ pageId: "1234" }, { objective: "leads",
      tracking: { utm: {} } });
    delete s.platform.settings.landingUrl;
    await make(x, s);
    expect(x.d.posts[0]!.body.objective_type).toBe("LEAD_GENERATION");
    expect(x.d.posts[2]!.body.page_list).toEqual([{ page_id: "1234" }]);
    const y = await ready();
    await make(y, spec({}, { bidding: { strategy: "cost-cap",
      cap: "12.50" } }));
    expect(y.d.posts[1]!.body).toMatchObject({ bid_type:
      "BID_TYPE_CUSTOM", conversion_bid_price: 12.5 });
  });
  it("a request id is a 63-bit number, one for each step", async () => {
    const x = await ready();
    await make(x, spec());
    const ids = x.d.posts.slice(0, 2).map((p) => p.body.request_id);
    expect(new Set(ids).size).toBe(2);
    for (const i of ids) expect(BigInt(i) < (1n << 63n)).toBe(true);
    const y = await ready();
    await make(y, spec());
    expect(y.d.posts[0]!.body.request_id).toBe(ids[0]);
  });
});

describe("a repeat and a part-way stop", () => {
  it("a repeat with the key touches nothing", async () => {
    const x = await ready();
    const a = await make(x, spec(), 3);
    const n = x.d.posts.length, seen = x.r.seen.length;
    const b = await make(x, spec(), 3);
    expect(b).toMatchObject({ ok: true, replayed: true, campaign: {
      id: a.campaign.id } });
    expect([x.d.posts.length, x.r.seen.length]).toEqual([n, seen]);
  });
  it("the same key for another plan is refused", async () => {
    const x = await ready();
    await make(x, spec(), 4);
    const b = await make(x, spec({}, { total: "450.00" }), 4);
    expect(b).toMatchObject({ ok: false, code: "idempotency-conflict" });
  });
  it("a lapsed token on the group resumes, one campaign", async () => {
    let lapsed = true;
    const x = await ready(door({ fail: (p) => p === "adgroup" && lapsed
      ? json(200, { code: 40105, message: "token" }) : undefined }));
    const a = await make(x, spec(), 5);
    expect(a).toMatchObject({ ok: false, code: "token-lapsed" });
    lapsed = false;
    const b = await make(x, spec(), 5);
    expect(b.ok).toBe(true);
    expect(x.d.posts.filter((p) => p.path.includes("campaign")))
      .toHaveLength(1);
  });
  it("no answer to a create: a repeat sends nothing", async () => {
    const x = await ready(door({ fail: (p) => {
      if (p === "adgroup") throw new Error("connection reset");
    } }));
    const a = await make(x, spec(), 6);
    expect(a).toMatchObject({ ok: false, code: "platform-error" });
    const n = x.d.posts.length;
    const b = await make(x, spec(), 6);
    expect(b.message).toContain("outcome unknown");
    expect(x.d.posts).toHaveLength(n);
  });
  it("TikTok's own refusal is final, and repeated as it was", async () => {
    const x = await ready(door({ fail: (p) => p === "adgroup"
      ? json(200, { code: 40002, message: "budget too low" }) : undefined }));
    const a = await make(x, spec(), 7), n = x.d.posts.length;
    expect(a).toMatchObject({ ok: false, code: "platform-error" });
    expect(a.message).toContain("TikTok said:");
    expect(await make(x, spec(), 7)).toMatchObject({ ok: false,
      message: a.message });
    expect(x.d.posts).toHaveLength(n);
  });
  it("a limit TikTok names holds the next call back", async () => {
    const x = await ready(door({ fail: () => json(429, { code: 40100,
      message: "too frequent" }) }));
    expect(await make(x, spec(), 8)).toMatchObject({ ok: false,
      code: "rate-limited" });
    const n = x.d.posts.length;
    expect(await make(x, spec(), 9)).toMatchObject({ ok: false,
      code: "rate-limited" });
    expect(x.d.posts).toHaveLength(n);
  });
});

/** Every plan below is refused before any request to the ad API. */
describe("refused with no request", () => {
  const cases: [string, object, object, string][] = [
    ["a budget above the caller's limit", { limit: "40.00" }, {},
      "invalid-input"],
    ["a total above the caller's limit", { limit: "300.00" }, {},
      "invalid-input"],
    ["a daily budget that passes the total over the schedule", {},
      { total: "200.00" }, "invalid-input"],
    ["a status in the settings", { operation_status: "ENABLE" }, {},
      "invalid-input"],
    ["a status the contract bans", { status: "ACTIVE" }, {},
      "invalid-input"],
    ["a budget in the settings", { budget: "9999.00" }, {},
      "invalid-input"],
    ["a creative with no post", { posts: {} }, {}, "invalid-input"],
    ["sales with no pixel", {}, { tracking: { utm: {} } },
      "invalid-input"],
    ["an objective Smart+ does not take here", {}, { objective:
      "traffic" }, "operation-not-offered"],
    ["manual bidding", {}, { bidding: { strategy: "manual" } },
      "operation-not-offered"],
  ];
  for (const [name, s, c, code] of cases) {
    it(name, async () => {
      const x = await ready();
      expect(await make(x, spec(s, c))).toMatchObject({ ok: false, code });
      expect(x.d.posts).toHaveLength(0);
      expect(x.d.gets).toHaveLength(0);
    });
  }
  it("an audience with interests, or a customer list", async () => {
    for (const a of [aud({ targeting: { locations: ["AE"], languages: [],
      interests: ["Bakeries"] } }), aud({ source: "customer-list",
      listFile: "files/list-1" })]) {
      const x = await ready(door(), a);
      expect((await make(x, spec())).ok).toBe(false);
      expect(x.d.posts).toHaveLength(0);
    }
  });
  it("another client, another platform, no worker, bad key", async () => {
    const x = await ready();
    const w = x.w;
    expect(await x.r.connector.createCampaign(w, "someone-else", {
      idempotencyKey: KEY(1), spec: spec() })).toMatchObject({
      code: "client-mismatch" });
    const meta = spec(); meta.platform.platform = "meta-ads";
    expect(await make(x, meta)).toMatchObject({ code:
      "operation-not-offered" });
    expect(await x.r.connector.createCampaign({} as never, CLIENT, {
      idempotencyKey: KEY(1), spec: spec() })).toMatchObject({ code:
      "not-permitted" });
    expect(await x.r.connector.createCampaign(w, CLIENT, {
      idempotencyKey: "x", spec: spec() })).toMatchObject({ code:
      "invalid-input" });
    expect(x.d.posts).toHaveLength(0);
  });
  it("an audience not in the store; an account not enabled", async () => {
    const x = await ready(door(), null);
    expect(await make(x, spec())).toMatchObject({ code: "not-found" });
    const y = await ready(door({ status: "STATUS_DISABLE" }));
    const a = await make(y, spec());
    expect(a).toMatchObject({ ok: false, code: "invalid-input" });
    expect(y.d.gets).toHaveLength(1);
    expect(y.d.posts).toHaveLength(0);
  });
});

describe("the writer's reach", () => {
  it("never calls a status or an update path", async () => {
    const x = await ready();
    await make(x, spec());
    for (const q of x.r.seen) {
      expect(new URL(q.url).pathname).not.toMatch(/status|update|enable/);
    }
  });
  it("no client is linked: not-linked, and nothing is sent", async () => {
    const x = await ready();
    const n = x.r.seen.length;
    const a: any = await x.r.connector.createCampaign(x.w, "nobody", {
      idempotencyKey: KEY(1), spec: { ...spec(), client: "nobody" } });
    expect(a.ok).toBe(false);
    expect(x.r.seen).toHaveLength(n);
  });
});
