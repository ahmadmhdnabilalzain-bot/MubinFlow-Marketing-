// A scripted Meta for the paid side: an ad account in AED, the
// create edges, the status changes, the listing edges and insights.
// It keeps what it was asked, so a test can say what was touched.
import { randomUUID } from "node:crypto";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import { createMetaConnector } from "../src";
import type { Http, HttpRequest, HttpResponse } from "../src";
import { at, healthy, json, link, on, CLIENT } from "./wkit";
import { scripted, START } from "./kit";
import type { Handler } from "./kit";

export const ACCT = "555000111";
export const AUD = "7d0a0000-0000-4000-8000-000000000001";
export const CR1 = "7d0a0000-0000-4000-8000-0000000000c1";
export const CR2 = "7d0a0000-0000-4000-8000-0000000000c2";
export const SPEC = "7d0a0000-0000-4000-8000-0000000000e1";

export type Seen = { posts: { path: string; form: URLSearchParams;
  auth: string }[]; n: number };

/** The account's own numbers can be changed by a test. */
export type Acct = { spend_cap: string; amount_spent: string;
  currency: string; account_status: number; min_daily_budget: string };

export function ads(o: { acct?: Partial<Acct>; days?: string[];
  running?: string[]; stuck?: { on: boolean; as?: "reset" | "token" };
  /** May answer or throw for any request before the scripted Meta. */
  hook?: (q: HttpRequest) => HttpResponse | undefined; lying?: boolean;
  current?: object } = {}) {
  const seen: Seen = { posts: [], n: 9000 };
  const acct: Acct = { spend_cap: "0", amount_spent: "0",
    currency: "AED", account_status: 1, min_daily_budget: "500",
    ...o.acct };
  const status = new Map<string, string>();
  const create = (edge: string) => at("POST", `act_${ACCT}/${edge}`,
    (u, r, f) => {
      seen.posts.push({ path: u.pathname, form: f,
        auth: r.headers.authorization! });
      return json(200, { id: String(++seen.n) });
    });
  const handlers: Handler[] = [...healthy(),
    on(`act_${ACCT}`, (u, r) => r.method === "GET" ? json(200,
      { id: `act_${ACCT}`, ...acct }) : undefined),
    at("POST", `act_${ACCT}`, (u, r, f) => {
      seen.posts.push({ path: u.pathname, form: f,
        auth: r.headers.authorization! });
      const v = f.get("spend_cap");
      if (v && !o.lying) acct.spend_cap = String(Math.round(Number(v) * 100));
      return json(200, { success: true });
    }),
    on(/^\d+$/, (_u, r) => r.method === "GET" && o.current
      ? json(200, o.current) : undefined),
    create("campaigns"), create("adsets"), create("adcreatives"),
    create("ads"), at("POST", /^\d+\/leadgen_forms$/, (u, r, f) => {
      seen.posts.push({ path: u.pathname, form: f,
        auth: r.headers.authorization! });
      return json(200, { id: String(++seen.n) });
    }),
    on("search", (u) => json(200, { data: [{ id: "6003", name:
      u.searchParams.get("q") === "Bakeries" ? "Bakeries" : "Other" }] })),
    on(/^\d+\/(adsets|ads)$/, (u) => json(200, { data: u.pathname
      .endsWith("/adsets") ? [{ id: "9101" }] : [{ id: "9201" },
        { id: "9202" }] })),
    on(`act_${ACCT}/campaigns`, () => json(200, { data: (o.running
      ?? ["9301", "9302"]).map((id) => ({ id, name: `c${id}` })) })),
    on(`act_${ACCT}/insights`, (u) => json(200, { data: (o.days ?? [])
      .map((d) => row(d, u.searchParams.get("level") ?? "campaign")) })),
    at("POST", /^\d+$/, (u, r, f) => {
      seen.posts.push({ path: u.pathname, form: f,
        auth: r.headers.authorization! });
      status.set(u.pathname.split("/").pop()!, f.get("status") ?? "");
      return json(200, { success: true });
    })];
  return { seen, handlers, acct, status, stuck: o.stuck,
    hook: o.hook };
}

const row = (d: string, level: string) => ({ date_start: d,
  campaign_id: "9001", adset_id: "9101", ad_id: "9201", spend: "12.50",
  account_currency: "AED", impressions: "1000",
  ...(d === "2026-12-03" ? {} : { reach: "800" }), clicks: "40",
  attribution_setting: "7d_click", level });

export const aud = (over: object = {}) => ({ id: AUD, client: CLIENT,
  platform: "meta-ads", name: "UAE bakery lovers", source: "targeting",
  targeting: { locations: ["AE"], languages: [], interests: ["Bakeries"],
    ageMin: 21, ageMax: 55 }, settings: {}, ...over });

export const spec = (settings: object = {}, common: object = {}): any => ({
  id: SPEC, client: CLIENT, period: "2026-12-01-31d",
    statusAtCreation: "paused",
  common: { objective: "traffic", budget: { amount: "50.00", per: "day" },
    total: "300.00", schedule: { start: "2026-12-10T08:00:00.000Z",
      end: "2026-12-17T08:00:00.000Z" }, audiences: [AUD],
    placements: ["feed"], bidding: { strategy: "lowest-cost" },
    creative: [CR1, CR2], tracking: { utm: {} }, ...common },
  platform: { platform: "meta-ads", settings: { limit: "500.00",
    specialAdCategories: ["NONE"], optimizationGoal: "LINK_CLICKS",
    billingEvent: "IMPRESSIONS", posts: { [CR1]: "1001_501",
      [CR2]: "1001_502" }, ...settings } } });

/** A rig whose seam can drop the connection on a create of an ad. */
function mk(h: ReturnType<typeof ads>, start: string,
  phase: number | "none" = 4) {
  const host = marketingMemoryHost({ start });
  const s = scripted(...h.handlers);
  const token = "USER-" + randomUUID();
  const http: Http = async (q) => {
    const hooked = h.hook?.(q);
    if (hooked) return hooked;
    if (h.stuck?.on && q.method === "POST"
      && /\/ads$/.test(new URL(q.url).pathname)) {
      if (h.stuck.as === "token") return { status: 401, headers: {},
        body: new TextEncoder().encode(JSON.stringify({ error: {
          code: 190, message: "token" } })) };
      throw new Error("connection reset");
    }
    return s.http(q);
  };
  const m = createMetaConnector({ store: host.ports.store,
    secrets: host.ports.secrets, adapter: host.capabilities.adapter,
    clock: host.ports.clock, http,
    ...(phase === "none" ? {} : { phase }) });
  return { host, token, seen: s.seen, ...m };
}

/** A linked client with an ad account chosen and an audience stored. */
export async function ready(h = ads(), start = START,
  phase: number | "none" = 4) {
  const r = mk(h, start, phase);
  await link(r as never, "facebook");
  await r.host.ports.store.create(CLIENT, "audience-spec", aud());
  const w = r.host.capabilities.worker;
  const u = await r.ads.useAccount(w, CLIENT, { adAccount: `act_${ACCT}` });
  return { r, w, h, u };
}
export { CLIENT, randomUUID };
