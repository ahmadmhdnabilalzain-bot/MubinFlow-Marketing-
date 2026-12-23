// "Paused again" is said only when the platform took the pause.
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

describe("a campaign Snapchat made live, whose pause fails", () => {
  it("is not said to be paused", async () => {
    const x = await ready({ made: "ACTIVE" });
    const a = await run(x, 41);
    expect(a.ok).toBe(false);
    expect(a.message).not.toContain("paused again");
    expect(a.message).toContain("look at the account");
  });
});
