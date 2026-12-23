// Review of the campaign writer (LEDGER 4vd): each test is one rule the
// paid door must keep, against a scripted TikTok. Nothing live is
// called.
import { describe, expect, it } from "vitest";
import {
  at, CLIENT, json, rig, adsSignedIn, signedIn, tokens, user, type Handler,
} from "./kit";

const ADV = "7001234567890123456", V13 = "/open_api/v1.3";
const SPEC = "7d0a0000-0000-4000-8000-0000000000e1";
const AUD = "7d0a0000-0000-4000-8000-000000000001";
const CR1 = "7d0a0000-0000-4000-8000-0000000000c1";
const AUD2 = "7d0a0000-0000-4000-8000-000000000002";
const say = (l: string, r: any, n: number) => console
  .log(`PROOF tiktok | ${l} | ok=${r.ok} code=${r.code ?? "-"} | ${
    String(r.message ?? "").slice(0, 80)} | writes=${n}`);
const KEY = (n: number) => `tt-grd-key-${String(n).padStart(8, "0")}`;
const done = (data: object) => json(200, { code: 0, message: "OK", data });

type Opts = { currency?: string; campaign503?: boolean };
function door(o: Opts = {}) {
  const posts: string[] = [];
  let n = 0, down = o.campaign503 ?? false;
  const create = (p: string, field: string): Handler => at("POST",
    `${V13}/smart_plus/${p}/create/`, (_r, u) => {
      posts.push(u.pathname);
      if (down && p === "campaign") {
        down = false;
        return json(503, { code: 50000, message: "system error" });
      }
      return done({ [field]: `70436261606469${46800 + ++n}` });
    });
  const info = at("GET", `${V13}/advertiser/info/`, () => done({
    list: [{ advertiser_id: ADV, currency: o.currency ?? "AED",
      status: "STATUS_ENABLE" }] }));
  return { posts, handlers: [info, create("campaign", "campaign_id"),
    create("adgroup", "adgroup_id"), create("ad", "smart_plus_ad_id")] };
}
const aud = (id: string) => ({ id, client: CLIENT, platform: "tiktok",
  name: "Dubai bakery lovers", source: "targeting", settings: {},
  targeting: { locations: ["AE"], languages: ["ar"], interests: [],
    ageMin: 21, ageMax: 40 } });
const spec = (common: object = {}): any => ({ id: SPEC, client: CLIENT,
  period: "2026-12-01-31d", statusAtCreation: "paused", common: {
    objective: "sales", budget: { amount: "50.00", per: "day" },
    total: "350.00", schedule: { start: "2026-12-10T08:00:00.000Z",
      end: "2026-12-16T08:00:00.000Z" }, audiences: [AUD, AUD2],
    placements: ["feed"], bidding: { strategy: "lowest-cost" },
    creative: [CR1], tracking: { pixel: "CPIXEL001",
      conversion: "SHOPPING", utm: {} }, ...common },
  platform: { platform: "tiktok-ads", settings: { limit: "500.00",
    advertiserId: ADV, locationIds: ["290557"], posts: { [CR1]:
      "7100000000000000001" }, identityType: "TT_USER",
    identityId: "id-demo-bakery", landingUrl: "https://bakery.example.ae",
    callToAction: "SHOP_NOW" } } });
async function ready(o: Opts = {}) {
  const d = door(o);
  const r = await rig([tokens().h, user(), ...d.handlers]);
  await signedIn(r);
  r.business.advertisers = [ADV];
  await adsSignedIn(r, ADV);
  for (const id of [AUD, AUD2]) await r.host.ports.store.create(CLIENT,
    "audience-spec", aud(id) as never);
  const w = r.host.capabilities.worker;
  const run = (n: number, s: unknown = spec()) => r.connector
    .createCampaign(w, CLIENT, { idempotencyKey: KEY(n), spec: s } as
      never) as Promise<any>;
  return { r, d, run };
}

describe("guard: money is the plan's, in dirhams", () => {
  it("an ad account in another currency is refused before a write",
    async () => {
      const x = await ready({ currency: "USD" });
      const a = await x.run(1);
      say("USD account", a, x.d.posts.length);
      expect(a).toMatchObject({ ok: false, code: "invalid-input" });
      expect(x.d.posts).toHaveLength(0);
    });
  it("an audience listed twice is refused before any request",
    async () => {
      const x = await ready();
      const n = x.r.seen.length;
      const a = await x.run(2, spec({ audiences: [AUD, AUD] }));
      say("doubled audience", a, x.d.posts.length);
      expect(a).toMatchObject({ ok: false, code: "invalid-input" });
      expect(x.d.posts).toHaveLength(0);
      expect(x.r.seen).toHaveLength(n);
    });
});

describe("guard: a server error after a write is unknown", () => {
  it("a 503 is 'answered, try again'; the repeat sends nothing",
    async () => {
      const x = await ready({ campaign503: true });
      const a = await x.run(3);
      expect(a).toMatchObject({ ok: false, code: "platform-error" });
      expect(a.message).toContain("answered, try again");
      expect(a.message).not.toMatch(/^TikTok said:/);
      const n = x.d.posts.length;
      const b = await x.run(3);
      say("503 answer", a, n);
      say("503 repeat", b, x.d.posts.length);
      expect(b.message).toContain("outcome unknown");
      expect(x.d.posts).toHaveLength(n);
    });
});
