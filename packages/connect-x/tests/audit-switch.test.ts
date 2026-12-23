// "Paused again" is said only when the platform took the pause.
import { describe, expect, it } from "vitest";
import { xAdsSignature } from "../src";
import { CLIENT, json, rig } from "./kit";
import type { Handler } from "./kit";

const ACCT = "18ce54d4x5t";
const FI = "lygyi";
const SPEC = "7d0a0000-0000-4000-8000-0000000000e1";
const AUD = "7d0a0000-0000-4000-8000-000000000001";
const CR1 = "7d0a0000-0000-4000-8000-0000000000c1";
const CR2 = "7d0a0000-0000-4000-8000-0000000000c2";
const KEY = (n: number) => `x-ads-key-${String(n).padStart(8, "0")}`;
const CREDS = { consumerKey: "ck-" + "a".repeat(8), consumerSecret:
  "cs-" + "b".repeat(8), token: "tk-" + "c".repeat(8), tokenSecret:
  "ts-" + "d".repeat(8) };

type Call = { method: string; path: string; form: Record<string, string>;
  auth: string };
type Opts = { currency?: string; live?: boolean; places?: string[];
  credit?: string; dropLine?: number;
  now?: Record<string, string>; running?: string[] };

/** A scripted X Ads API that takes writes and says what it got. */
function adsApi(o: Opts = {}) {
  const calls: Call[] = [];
  let n = 0, dropped = 0;
  const fail = { put: false };
  const handler: Handler = (r, u) => {
    if (u.hostname !== "ads-api.x.com") return undefined;
    const path = u.pathname.replace(/^\/12\//, "");
    const form = Object.fromEntries(new URLSearchParams(r.body
      ? new TextDecoder().decode(r.body) : u.search));
    const p = path.replace(`accounts/${ACCT}/`, "");
    if (r.method !== "GET") calls.push({ method: r.method, path: p, form,
      auth: r.headers.authorization! });
    return route(r.method, p, form, u);
  };
  const route = (m: string, p: string, f: Record<string, string>,
    u: URL) => {
    if (m === "GET" && p === `funding_instruments/${FI}`) return json(200,
      { data: { id: FI, currency: o.currency ?? "AED",
        credit_limit_local_micro: o.credit ?? "0" } });
    if (m === "GET" && p === "targeting_criteria/locations") {
      const q = u.searchParams.get("q") ?? "";
      return json(200, { data: (o.places ?? ["Dubai", "Sharjah",
        "United Arab Emirates"]).filter((x) => x === q).map((x) => ({
        name: x, targeting_value: `loc-${x.toLowerCase().slice(0, 3)}` })) });
    }
    if (m === "GET" && p === "campaigns/c1") return json(200, { data: {
      daily_budget_amount_local_micro: "50000000",
      total_budget_amount_local_micro: "300000000", ...o.now } });
    if (m === "GET" && p === "line_items") return json(200, { data: (
      o.running ?? ["l1"]).map((id) => ({ id })) });
    if (m === "POST" && p === "campaigns") return json(200, { data: {
      id: "c1", entity_status: o.live ? "ACTIVE" : f.entity_status } });
    if (m === "POST" && p === "line_items") {
      if (dropped < (o.dropLine ?? 0)) {
        dropped += 1; throw new Error("connection reset");
      }
      return json(200, { data: { id: `l${++n}`, entity_status:
        f.entity_status } });
    }
    if (m === "POST") return json(200, { data: { id: "t1" } });
    if (m === "PUT" && fail.put) return json(500, {});
    if (m === "PUT") return json(200, { data: { entity_status:
      f.entity_status } });
    return undefined;
  };
  return { calls, handlers: [handler], fail };
}

const aud = (over: object = {}) => ({ id: AUD, client: CLIENT,
  platform: "x-ads", name: "UAE bakery lovers", source: "targeting",
  targeting: { locations: ["Dubai", "Sharjah"], languages: [],
    interests: [] }, settings: {}, ...over });

const spec = (settings: object = {}, common: object = {}): any => ({
  id: SPEC, client: CLIENT, period: "2026-12-01-31d",
  statusAtCreation: "paused",
  common: { objective: "engagement", budget: { amount: "50.00",
    per: "day" }, total: "300.00", schedule: { start:
    "2026-12-10T08:00:00.000Z", end: "2026-12-17T08:00:00.000Z" },
  audiences: [AUD], placements: ["feed"], bidding: { strategy:
    "lowest-cost" }, creative: [CR1, CR2], tracking: { utm: {} },
  ...common },
  platform: { platform: "x-ads", settings: { limit: "500.00",
    accountId: ACCT, fundingInstrumentId: FI, tweets: { [CR1]: "9001",
      [CR2]: "9002" }, ...settings } } });

async function ready(o: Opts = {}, phase: number | null = 4,
  a: object = aud(), creds: boolean = true) {
  const h = adsApi(o);
  const ads = { credentials: async () => creds ? CREDS : undefined,
    ...(phase === null ? {} : { phase }) };
  const r = rig(h.handlers, () => ({ ads }) as never);
  await r.host.ports.store.create(CLIENT, "audience-spec", a);
  const w = r.host.capabilities.worker;
  const c = r.connector as any;
  const make = (key: number, s = spec()) => c.createCampaign(w, CLIENT,
    { idempotencyKey: KEY(key), spec: s });
  return { r, h, w, c, make };
}
const writes = (h: ReturnType<typeof adsApi>) => h.calls.map((c) =>
  `${c.method} ${c.path}`);

describe("a campaign X made live, whose pause fails", () => {
  it("is not said to be paused", async () => {
    const { h, make } = await ready({ live: true });
    h.fail.put = true;
    const a: any = await make(41);
    expect(a.ok).toBe(false);
    expect(a.message).not.toContain("paused again");
    expect(a.message).toContain("look at the account");
  });
});
