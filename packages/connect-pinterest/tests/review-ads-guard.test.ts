// Review of the campaign writer (LEDGER 4vd), as the Snapchat review:
// each test is one rule the paid door must keep, against a scripted
// Pinterest. Nothing live is called.
import { describe, expect, it } from "vitest";
import { CLIENT, START, at, body, healthy, json, link, rig }
  from "./kit";
import type { Handler } from "./kit";

const ACCT = "549755885175";
const SPEC = "7d0a0000-0000-4000-8000-0000000000e1";
const AUD = "7d0a0000-0000-4000-8000-000000000001";
const CR1 = "7d0a0000-0000-4000-8000-0000000000c1";
const KEY = (n: number) => `pin-grd-key-${String(n).padStart(8, "0")}`;
const AUD2 = "7d0a0000-0000-4000-8000-000000000002";
void START;
const say = (pkg: string, l: string, r: any, n: number) => console
  .log(`PROOF ${pkg} | ${l} | ok=${r.ok} code=${r.code ?? "-"} | ${
    String(r.message ?? "").slice(0, 80)} | writes=${n}`);

type Opts = { currency?: string; live?: boolean; fail503?: boolean };
function pin(o: Opts = {}) {
  const posts: string[] = [], patches: any[] = [];
  let n = 100, down = o.fail503 ?? false;
  const hs: Handler[] = [...healthy(),
    at("GET", `ad_accounts/${ACCT}`, () => json(200,
      { id: ACCT, currency: o.currency ?? "AED" })),
    at("POST", /^ad_accounts\/\d+\/\w+$/, (u, r) => {
      const e = u.pathname.split("/").pop()!;
      posts.push(e);
      if (down && e === "campaigns") {
        down = false;
        return json(503, { code: 1, message: "unavailable" });
      }
      return json(200, { items: body(r).map((x: any) => ({ data: {
        id: String(++n), status: o.live && e === "campaigns" ? "ACTIVE"
          : x.status } })) });
    }),
    at("PATCH", /^ad_accounts\/\d+\/\w+$/, (_u, r) => {
      patches.push(body(r));
      return json(200, { items: body(r).map((x: any) => ({ data: x })) });
    })];
  return { hs, posts, patches };
}
const aud = (id: string) => ({ id, client: CLIENT, platform: "pinterest",
  name: "UAE bakery lovers", source: "targeting", settings: {},
  targeting: { locations: ["Dubai"], languages: [], interests: [],
    ageMin: 21, ageMax: 40 } });
const spec = (common: object = {}): any => ({ id: SPEC, client: CLIENT,
  period: "2026-12-01-31d", statusAtCreation: "paused", common: {
    objective: "traffic", budget: { amount: "50.00", per: "day" },
    total: "300.00", schedule: { start: "2026-12-10T08:00:00.000Z",
      end: "2026-12-17T08:00:00.000Z" }, audiences: [AUD, AUD2],
    placements: ["feed"], bidding: { strategy: "lowest-cost" },
    creative: [CR1], tracking: { utm: {} }, ...common },
  platform: { platform: "pinterest-ads", settings: { limit: "500.00",
    adAccountId: ACCT, pins: { [CR1]: "1001" } } } });
async function ready(o: Opts = {}) {
  const p = pin(o);
  const r = rig(p.hs, (host) => ({ ads: { store: host.ports.store,
    phase: 4 } }) as never);
  await link(r);
  for (const id of [AUD, AUD2]) await r.host.ports.store.create(CLIENT,
    "audience-spec", aud(id) as never);
  const w = r.host.capabilities.worker;
  const run = (n: number, s: unknown = spec()) => (r.connector as any)
    .createCampaign(w, CLIENT, { idempotencyKey: KEY(n), spec: s });
  return { r, p, run };
}

describe("guard: money is the plan's, in dirhams", () => {
  it("an ad account in another currency is refused before a write",
    async () => {
      const x = await ready({ currency: "USD" });
      const a = await x.run(1);
      say("pinterest", "USD account", a, x.p.posts.length);
      expect(a).toMatchObject({ ok: false, code: "invalid-input" });
      expect(x.p.posts).toHaveLength(0);
    });
  it("an audience listed twice is refused before any request",
    async () => {
      const x = await ready();
      const n = x.r.seen.length;
      const a = await x.run(2, spec({ audiences: [AUD, AUD] }));
      say("pinterest", "doubled audience", a, x.p.posts.length);
      expect(a).toMatchObject({ ok: false, code: "invalid-input" });
      expect(x.p.posts).toHaveLength(0);
      expect(x.r.seen).toHaveLength(n);
    });
});

describe("guard: a server error after a write is unknown", () => {
  it("a 503 is 'answered, try again'; the repeat sends nothing",
    async () => {
      const x = await ready({ fail503: true });
      const a = await x.run(3);
      expect(a).toMatchObject({ ok: false, code: "platform-error" });
      expect(a.message).toContain("answered, try again");
      expect(a.message).not.toMatch(/^Pinterest said:/);
      const n = x.p.posts.length;
      const b = await x.run(3);
      say("pinterest", "503 answer", a, n);
      say("pinterest", "503 repeat", b, x.p.posts.length);
      expect(b.message).toContain("outcome unknown");
      expect(x.p.posts).toHaveLength(n);
    });
});

describe("guard: nothing goes live", () => {
  it("a campaign that comes back ACTIVE is paused at once, once",
    async () => {
      const x = await ready({ live: true });
      const a = await x.run(4);
      say("pinterest", "ACTIVE reply", a, x.p.patches.length);
      expect(a).toMatchObject({ ok: false, code: "platform-error" });
      expect(x.p.patches).toHaveLength(1);
      expect(x.p.patches[0]).toEqual([{ id: "101", status: "PAUSED" }]);
      expect(x.p.posts).toEqual(["campaigns"]);
    });
});
