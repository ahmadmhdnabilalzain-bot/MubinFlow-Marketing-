// Independent review of the campaign writer (LEDGER 4vd): each test
// shows one bug found reading the code cold, against a scripted
// LinkedIn. Nothing live is called.
import { describe, expect, it } from "vitest";
import {
  at, CLIENT, empty, healthy, json, link, rig, type Handler,
} from "./kit";

const ACCT = "512352200", GROUP = "635137195", GEO = "urn:li:geo:104305776";
const SPEC = "7d0a0000-0000-4000-8000-0000000000e1";
const AUD = "7d0a0000-0000-4000-8000-0000000000a1";
const CR = "7d0a0000-0000-4000-8000-0000000000c1";
const KEY = (n: number) => `rev-key-${String(n).padStart(8, "0")}`;
const aud = { id: AUD, client: CLIENT, platform: "linkedin-ads",
  name: "UAE", source: "targeting", settings: {}, targeting: {
    locations: ["AE"], languages: [], interests: [] } };
const spec = (common: object = {}): any => ({ id: SPEC, client: CLIENT,
  period: "2026-12-01-31d", statusAtCreation: "paused", common: {
    objective: "awareness", budget: { amount: "50.00", per: "day" },
    total: "300.00", schedule: { start: "2026-12-10T08:00:00.000Z",
      end: "2026-12-17T08:00:00.000Z" }, audiences: [AUD],
    placements: ["feed"], bidding: { strategy: "lowest-cost" },
    creative: [CR], tracking: { utm: {} }, ...common },
  platform: { platform: "linkedin-ads", settings: { adAccount: ACCT,
    limit: "500.00", uaeGeo: GEO } } });

function li(currency = "AED") {
  const posts: string[] = [];
  const hs: Handler[] = [...healthy(),
    at("GET", `adAccounts/${ACCT}`, () => json(200, { currency,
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
    at("GET", `adAccounts/${ACCT}/adCampaignGroups/${GROUP}`, () =>
      json(200, { status: "DRAFT" })),
    at("GET", /^adAccounts\/\d+\/adCampaigns\/\d+$/, () =>
      json(200, { status: "PAUSED" }))];
  return { hs, posts };
}
async function ready(currency?: string) {
  const s = li(currency), r = rig(s.hs);
  await link(r);
  await r.host.ports.store.create(CLIENT, "audience-spec", aud as never);
  return { r, s, w: r.host.capabilities.worker };
}
type X = Awaited<ReturnType<typeof ready>>;
const run = (x: X, n: number, sp: unknown = spec()) =>
  x.r.connector.createCampaign(x.w, CLIENT, { idempotencyKey: KEY(n),
    spec: sp } as never) as Promise<any>;

describe("review: idempotency while a call is running", () => {
  it("the same key with another plan, at once, is a conflict",
    async () => {
      const x = await ready();
      const [a, b] = await Promise.all([run(x, 1),
        run(x, 1, spec({ total: "310.00" }))]);
      expect(a.ok).toBe(true);
      expect(b).toMatchObject({ ok: false,
        code: "idempotency-conflict" });
      expect(x.s.posts.filter((p) => p === "group")).toHaveLength(1);
    });
});

describe("review: money is the plan's, in dirhams", () => {
  it("an ad account in another currency is refused before a write",
    async () => {
      const x = await ready("USD");
      expect(await run(x, 2)).toMatchObject({ ok: false,
        code: "invalid-input" });
      expect(x.s.posts).toHaveLength(0);
    });
  it("an audience listed twice is refused, not half-made", async () => {
    const x = await ready();
    const a = await run(x, 3, spec({ audiences: [AUD, AUD] }));
    expect(a).toMatchObject({ ok: false, code: "invalid-input" });
    expect(x.s.posts).toHaveLength(0);
  });
});
