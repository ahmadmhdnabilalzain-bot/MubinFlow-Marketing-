// Review of the campaign writer (LEDGER 4vd): each test is one rule the
// paid door must keep, against a scripted X Ads API. Nothing live is
// called.
import { describe, expect, it } from "vitest";
import { CLIENT, json, rig } from "./kit";
import type { Handler } from "./kit";

const ACCT = "18ce54d4x5t", FI = "lygyi";
const SPEC = "7d0a0000-0000-4000-8000-0000000000e1";
const AUD = "7d0a0000-0000-4000-8000-000000000001";
const CR1 = "7d0a0000-0000-4000-8000-0000000000c1";
const AUD2 = "7d0a0000-0000-4000-8000-000000000002";
const say = (l: string, r: any, n: number) => console
  .log(`PROOF x | ${l} | ok=${r.ok} code=${r.code ?? "-"} | ${
    String(r.message ?? "").slice(0, 80)} | writes=${n}`);
const KEY = (n: number) => `x-grd-key-${String(n).padStart(8, "0")}`;
const CREDS = { consumerKey: "ck-" + "a".repeat(8), consumerSecret:
  "cs-" + "b".repeat(8), token: "tk-" + "c".repeat(8), tokenSecret:
  "ts-" + "d".repeat(8) };

type Opts = { currency?: string; live?: boolean; campaign503?: boolean };
function api(o: Opts = {}) {
  const writes: string[] = [], puts: string[] = [];
  let down = o.campaign503 ?? false;
  const h: Handler = (r, u) => {
    if (u.hostname !== "ads-api.x.com") return undefined;
    const p = u.pathname.replace(/^\/12\/(accounts\/[^/]+\/)?/, "");
    const f = Object.fromEntries(new URLSearchParams(r.body
      ? new TextDecoder().decode(r.body) : u.search));
    if (r.method === "GET" && p.startsWith("funding_instruments/")) {
      return json(200, { data: { id: FI, currency: o.currency ?? "AED",
        credit_limit_local_micro: "0" } });
    }
    if (r.method === "GET" && p === "targeting_criteria/locations") {
      return json(200, { data: [{ name: "Dubai",
        targeting_value: "loc-dub" }] });
    }
    if (r.method === "PUT") { puts.push(p); return json(200,
      { data: { entity_status: f.entity_status } }); }
    if (r.method !== "POST") return undefined;
    writes.push(p);
    if (down && p === "campaigns") {
      down = false;
      return json(503, { errors: [{ code: "SERVICE_UNAVAILABLE" }] });
    }
    return json(200, { data: { id: `i${writes.length}`, entity_status:
      o.live && p === "campaigns" ? "ACTIVE" : f.entity_status } });
  };
  return { writes, puts, h };
}
const aud = (id: string) => ({ id, client: CLIENT, platform: "x-ads",
  name: "UAE bakery lovers", source: "targeting", settings: {},
  targeting: { locations: ["Dubai"], languages: [], interests: [] } });
const spec = (common: object = {}): any => ({ id: SPEC, client: CLIENT,
  period: "2026-12-01-31d", statusAtCreation: "paused", common: {
    objective: "engagement", budget: { amount: "50.00", per: "day" },
    total: "300.00", schedule: { start: "2026-12-10T08:00:00.000Z",
      end: "2026-12-17T08:00:00.000Z" }, audiences: [AUD, AUD2],
    placements: ["feed"], bidding: { strategy: "lowest-cost" },
    creative: [CR1], tracking: { utm: {} }, ...common },
  platform: { platform: "x-ads", settings: { limit: "500.00",
    accountId: ACCT, fundingInstrumentId: FI, tweets: { [CR1]: "9001" } } } });
async function ready(o: Opts = {}) {
  const a = api(o);
  const r = rig([a.h], () => ({ ads: { credentials: async () => CREDS,
    phase: 4 } }) as never);
  for (const id of [AUD, AUD2]) await r.host.ports.store.create(CLIENT,
    "audience-spec", aud(id) as never);
  const w = r.host.capabilities.worker;
  const run = (n: number, s: unknown = spec()) => (r.connector as any)
    .createCampaign(w, CLIENT, { idempotencyKey: KEY(n), spec: s });
  return { r, a, run };
}

describe("guard: money is the plan's, in dirhams", () => {
  it("a funding instrument in another currency is refused unwritten",
    async () => {
      const x = await ready({ currency: "USD" });
      const a = await x.run(1);
      say("USD account", a, x.a.writes.length);
      expect(a).toMatchObject({ ok: false, code: "invalid-input" });
      expect(x.a.writes).toHaveLength(0);
    });
  it("an audience listed twice is refused before any request",
    async () => {
      const x = await ready();
      const n = x.r.seen.length;
      const a = await x.run(2, spec({ audiences: [AUD, AUD] }));
      say("doubled audience", a, x.a.writes.length);
      expect(a).toMatchObject({ ok: false, code: "invalid-input" });
      expect(x.a.writes).toHaveLength(0);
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
      expect(a.message).not.toMatch(/^X said:/);
      const n = x.a.writes.length;
      const b = await x.run(3);
      say("503 answer", a, n);
      say("503 repeat", b, x.a.writes.length);
      expect(b.message).toContain("outcome unknown");
      expect(x.a.writes).toHaveLength(n);
    });
});

describe("guard: nothing goes live", () => {
  it("a campaign that comes back ACTIVE is paused at once, once",
    async () => {
      const x = await ready({ live: true });
      const a = await x.run(4);
      say("ACTIVE reply", a, x.a.puts.length);
      expect(a).toMatchObject({ ok: false, code: "platform-error" });
      expect(x.a.puts).toEqual(["campaigns/i1"]);
      expect(x.a.writes).toEqual(["campaigns"]);
    });
});
