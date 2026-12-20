// Review of the paid door (LEDGER 4vd): nothing goes live, and the
// place is the UAE alone (4fq). Against a scripted LinkedIn; nothing
// live is called.
import { describe, expect, it } from "vitest";
import {
  at, CLIENT, empty, healthy, json, link, rig, type Handler,
} from "./kit";

const ACCT = "512352200", GROUP = "635137195", GEO = "urn:li:geo:104305776";
const SPEC = "7d0a0000-0000-4000-8000-0000000000e1";
const AUD = "7d0a0000-0000-4000-8000-0000000000a1";
const CR = "7d0a0000-0000-4000-8000-0000000000c1";
const AUD2 = "7d0a0000-0000-4000-8000-0000000000a2";
const say = (l: string, r: any, n: number) => console
  .log(`PROOF linkedin | ${l} | ok=${r.ok} code=${r.code ?? "-"} | ${
    String(r.message ?? "").slice(0, 80)} | writes=${n}`);
const KEY = (n: number) => `grd-key-${String(n).padStart(8, "0")}`;
const aud = (id: string) => ({ id, client: CLIENT, platform: "linkedin-ads",
  name: "UAE", source: "targeting", settings: {}, targeting: {
    locations: ["AE"], languages: [], interests: [] } });
const spec = (geo = GEO): any => ({ id: SPEC, client: CLIENT,
  period: "2026-12-01-31d", statusAtCreation: "paused", common: {
    objective: "awareness", budget: { amount: "50.00", per: "day" },
    total: "300.00", schedule: { start: "2026-12-10T08:00:00.000Z",
      end: "2026-12-17T08:00:00.000Z" }, audiences: [AUD, AUD2],
    placements: ["feed"], bidding: { strategy: "lowest-cost" },
    creative: [CR], tracking: { utm: {} } },
  platform: { platform: "linkedin-ads", settings: { adAccount: ACCT,
    limit: "500.00", uaeGeo: geo } } });

type Opts = { groupLive?: boolean; campaignLive?: boolean };
function li(o: Opts = {}) {
  const posts: string[] = [], patches: { path: string; body: any }[] = [];
  const patch = (path: RegExp | string): Handler => at("POST", path,
    (u, r) => {
      patches.push({ path: u.pathname, body: JSON.parse(
        new TextDecoder().decode(r.body)) });
      return empty(204);
    });
  const hs: Handler[] = [...healthy(),
    at("GET", `adAccounts/${ACCT}`, () => json(200, { currency: "AED",
      status: "ACTIVE", type: "BUSINESS" })),
    at("POST", `adAccounts/${ACCT}/adCampaignGroups`, () => {
      posts.push("group");
      return empty(201, { "x-restli-id": GROUP });
    }),
    at("POST", `adAccounts/${ACCT}/adCampaigns`, () => {
      posts.push("campaign");
      return empty(201, { "x-restli-id": String(700000000
        + posts.length) });
    }),
    patch(`adAccounts/${ACCT}/adCampaignGroups/${GROUP}`),
    patch(/^adAccounts\/\d+\/adCampaigns\/\d+$/),
    at("GET", `adAccounts/${ACCT}/adCampaignGroups/${GROUP}`, () =>
      json(200, { status: o.groupLive ? "ACTIVE" : "DRAFT" })),
    at("GET", /^adAccounts\/\d+\/adCampaigns\/\d+$/, () =>
      json(200, { status: o.campaignLive ? "ACTIVE" : "PAUSED" }))];
  return { hs, posts, patches };
}
async function ready(o: Opts = {}) {
  const s = li(o), r = rig(s.hs);
  await link(r);
  for (const id of [AUD, AUD2]) await r.host.ports.store.create(CLIENT,
    "audience-spec", aud(id) as never);
  const run = (n: number, sp: unknown = spec()) => r.connector
    .createCampaign(r.host.capabilities.worker, CLIENT,
      { idempotencyKey: KEY(n), spec: sp } as never) as Promise<any>;
  return { r, s, run };
}
const paused = { patch: { $set: { status: "PAUSED" } } };

describe("guard: nothing goes live", () => {
  it("a campaign group that reads back ACTIVE is paused at once, once",
    async () => {
      const x = await ready({ groupLive: true });
      const a = await x.run(1);
      say("group ACTIVE", a, x.s.patches.length);
      expect(a).toMatchObject({ ok: false, code: "platform-error" });
      expect(a.message).toContain("not paused");
      expect(x.s.patches).toEqual([{ path: expect.stringContaining(
        `/adCampaignGroups/${GROUP}`), body: paused }]);
      expect(x.s.posts).toEqual(["group"]);
    });
  it("a campaign that reads back ACTIVE is paused at once, once",
    async () => {
      const x = await ready({ campaignLive: true });
      const c = await x.run(2);
      say("campaign ACTIVE", c, x.s.patches.length);
      expect(c).toMatchObject({ ok: false, code: "platform-error" });
      expect(x.s.patches).toHaveLength(1);
      expect(x.s.patches[0]!.path).toMatch(/\/adCampaigns\/\d+$/);
      expect(x.s.patches[0]!.body).toEqual(paused);
    });
});

describe("guard: the UAE alone (4fq)", () => {
  it("a place URN other than the UAE's is refused before a request",
    async () => {
      const x = await ready();
      const n = x.r.seen.length;
      const a = await x.run(3, spec("urn:li:geo:103644278"));
      say("non-UAE place", a, x.s.posts.length);
      expect(a).toMatchObject({ ok: false, code: "invalid-input" });
      expect(x.s.posts).toHaveLength(0);
      expect(x.r.seen).toHaveLength(n);
    });
});
