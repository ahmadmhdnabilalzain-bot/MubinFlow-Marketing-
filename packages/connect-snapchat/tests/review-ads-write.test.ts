// Independent review of the campaign writer (LEDGER 4vd): each test
// shows one bug found reading the code cold, against a scripted
// Snapchat. Nothing live is called.
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  at, CLIENT, json, link, rig, text, me, type Handler,
} from "./kit";

const ACCT = randomUUID(), CAMP = randomUUID();
const SPEC = "7d0a0000-0000-4000-8000-0000000000e1";
const AUD = "7d0a0000-0000-4000-8000-0000000000a1";
const CR = "7d0a0000-0000-4000-8000-0000000000c1";
const KEY = (n: number) => `rev-key-${String(n).padStart(8, "0")}`;
const aud = { id: AUD, client: CLIENT, platform: "snapchat-ads",
  name: "UAE", source: "targeting", settings: {}, targeting: {
    locations: ["AE"], languages: ["en"], interests: [] } };
const spec = (common: object = {}): any => ({ id: SPEC, client: CLIENT,
  period: "2026-12-01-31d", statusAtCreation: "paused", common: {
    objective: "awareness", budget: { amount: "50.00", per: "day" },
    total: "300.00", schedule: { start: "2026-12-10T08:00:00.000Z",
      end: "2026-12-17T08:00:00.000Z" }, audiences: [AUD],
    placements: ["feed"], bidding: { strategy: "lowest-cost" },
    creative: [CR], tracking: { utm: {} }, ...common },
  platform: { platform: "snapchat-ads", settings: { adAccount: ACCT,
    limit: "500.00" } } });

type Opts = { currency?: string; campaign503?: boolean };
function snap(o: Opts = {}) {
  const posts: string[] = [];
  const hs: Handler[] = [me,
    at("GET", `/v1/adaccounts/${ACCT}`, () => json(200, {
      request_status: "SUCCESS", adaccounts: [{ sub_request_status:
        "SUCCESS", adaccount: { id: ACCT, status: "ACTIVE",
          currency: o.currency ?? "AED" } }] })),
    at("POST", /\/adaccounts\/[^/]+\/campaigns$/, (u) => {
      posts.push(u.pathname);
      if (o.campaign503) return json(503, { error_code: "E5",
        display_message: "unavailable" });
      return json(200, { request_status: "SUCCESS", campaigns: [{
        sub_request_status: "SUCCESS", campaign: { id: CAMP,
          status: "PAUSED" } }] });
    }),
    at("POST", /\/campaigns\/[^/]+\/adsquads$/, (u, r) => {
      posts.push(u.pathname + text(r).length);
      return json(200, { request_status: "SUCCESS", adsquads: [{
        sub_request_status: "SUCCESS", adsquad: { id: randomUUID(),
          status: "PAUSED" } }] });
    })];
  return { hs, posts };
}
async function ready(o: Opts = {}) {
  const s = snap(o), r = rig(s.hs);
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
      expect(x.s.posts.filter((p) => p.endsWith("/campaigns")))
        .toHaveLength(1);
    });
});

describe("review: money is the plan's, in dirhams", () => {
  it("an ad account in another currency is refused before a write",
    async () => {
      const x = await ready({ currency: "USD" });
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

describe("review: a server error after a write is unknown", () => {
  it("a 503 on the campaign is not reported as Snapchat's final word",
    async () => {
      const x = await ready({ campaign503: true });
      const a = await run(x, 4);
      expect(a).toMatchObject({ ok: false, code: "platform-error" });
      expect(a.message).not.toMatch(/^Snapchat said:/);
      const n = x.s.posts.length;
      const b = await run(x, 4);
      expect(b.message).toContain("outcome unknown");
      expect(x.s.posts).toHaveLength(n);
    });
});
