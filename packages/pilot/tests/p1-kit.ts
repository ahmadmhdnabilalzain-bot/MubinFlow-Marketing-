// The proof of Phase 1's join: a made-up client, scripted stand-ins
// for Meta, the data provider and Google, five made-up leaders, and
// tokens made at run time. Nothing here makes a live call.
import { randomUUID } from "node:crypto";
import { READ_AT } from "@payroll/marketing-public-provider";
import type { Http, HttpRequest, HttpResponse } from
  "@payroll/marketing-public-provider";
import type { Place } from "@payroll/marketing-field-library";
import {
  marketingFlagger, marketingScriptedClassifier, marketingTaskId,
  marketingTodoOf, type MarketingPorts,
} from "@payroll/marketing/marketing";
import { marketingToolHost }
  from "../../marketing/tests/marketing/services/pointed-host";
import type { MarketingStep } from "@payroll/engine/marketing";
import type { MarketingTask } from "@payroll/contract";
import { CLIENT } from "./kit";
import type { MarketingClock } from "@payroll/marketing/marketing";

// the day after the price table was read: a clock pinned by whole days
// stays on or after that day, at any time of day
export const NOW = new Date(Date.parse(`${READ_AT}T09:00:00.000Z`)
  + 86_400_000).toISOString();

/** NOW and nothing else: the day does not depend on when the test runs. */
export const fixedClock: MarketingClock = {
  now: async () => ({ ok: true, instant: NOW }),
  localDate: async () => ({ ok: true, date: NOW.slice(0, 10) }),
};
export const PERIOD = "2026-12-01-31d";
const enc = (s: string) => new TextEncoder().encode(s);
export const json = (status: number, v: unknown,
  headers: Record<string, string> = {}): HttpResponse => ({ status,
  headers: { "content-type": "application/json", ...headers },
  body: enc(JSON.stringify(v)) });

export type Route = (r: HttpRequest) => HttpResponse | undefined;
/** A scripted seam: the first route that answers wins. */
export function seam(...rs: Route[]) {
  const seen: HttpRequest[] = [];
  const http: Http = async (r) => {
    seen.push(r);
    for (const f of rs) { const a = f(r); if (a) return a; }
    return json(404, { error: { code: 100, message: "no route" } });
  };
  return { http, seen };
}

/** Tokens made at run time: long enough not to look like stand-ins. */
export const secrets = () => ({
  META: `META-${randomUUID()}`, PROVIDER: `PROV-${randomUUID()}`,
  GOOGLE: `GOOG-${randomUUID()}` });

const q = (u: URL, k: string) => u.searchParams.get(k) ?? "";
const path = (r: HttpRequest) => new URL(r.url).pathname
  .replace(/^\/v[\d.]+\//, "");

function insights(u: URL) {
  const m = q(u, "metric");
  if (m === "online_followers") return json(200, { data: [{
    name: m, period: "lifetime", values: [{ value: { "9": 12 } }] }] });
  if (m === "follower_demographics") {
    const b = q(u, "breakdown");
    return json(200, { data: [{ name: m, total_value: { breakdowns: [{
      dimension_keys: ["timeframe", b], results: [{ dimension_values:
        ["THIS_MONTH", b === "age" ? "25-34" : "AE"], value: 7 }] }] } }] });
  }
  const d = new Date(Number(q(u, "since")) * 1000).getUTCDate();
  return json(200, { data: m.split(",").map((name) => ({
    name, period: "day", total_value: { value: d * 10 } })) });
}

/** The client's Meta: a Page and an Instagram account with 28 days. */
export const clientMeta: Route = (r) => {
  const u = new URL(r.url);
  const p = path(r);
  if (p === "me/permissions") return json(200, { data: [
    "instagram_basic", "instagram_manage_insights",
    "pages_read_engagement", "pages_show_list", "read_insights"].map(
    (n) => ({ permission: n, status: "granted" })) });
  if (p === "me/accounts") return json(200, { data: [{ id: "1001",
    name: "Demo Bakery", access_token: `PAGE-${randomUUID()}`,
    instagram_business_account: { id: "2001", username: "demobakery" } }] });
  if (p === "2001/insights") return insights(u);
  if (p === "2001/media") return json(200, { data: [{ id: "3001",
    media_type: "VIDEO", media_product_type: "REELS",
    timestamp: "2026-12-02T10:00:00+0000",
    permalink: "https://www.instagram.com/reel/m1/",
    like_count: 5, comments_count: 1 }, { id: "3002", media_type: "IMAGE",
    media_product_type: "FEED", timestamp: "2026-12-01T10:00:00+0000",
    permalink: "https://www.instagram.com/p/m2/", like_count: 4,
    comments_count: 0 }] });
  if (/^3\d+\/insights$/.test(p)) return json(200, { data: q(u, "metric")
    .split(",").filter((n) => n !== "saved").map((name) => ({ name,
      period: "lifetime", values: [{ value: 3 }] })) });
  return undefined;
};

/** A scripted Meta business discovery of one made-up rival. */
export const discovery = (handle: string): Route => (r) => {
  const f = q(new URL(r.url), "fields");
  if (path(r) !== "2001" || !f.includes(`username(${handle})`)) {
    return undefined;
  }
  return f.includes("media.limit") ? json(200, { business_discovery: {
    media: { data: [1, 2, 3].map((n) => ({ id: `ig${n}`,
      media_type: "VIDEO", media_product_type: "REELS",
      timestamp: `2026-11-${10 + n}T10:00:00+0000`,
      permalink: `https://www.instagram.com/reel/ig${n}/`,
      like_count: 100 * n, comments_count: 10, view_count: 5000 * n })) },
    id: "9" }, id: "2001" })
    : json(200, { business_discovery: { username: handle, name: "Rival",
      followers_count: 9000, follows_count: 50, media_count: 200,
      id: "9" }, id: "2001" });
};

/** Five made-up leaders: handles on TikTok, one place each. */
export const LEADERS = [1, 2, 3, 4, 5].map((n) => ({ n,
  handle: `leader.${n}`, place: `ChIJmade${n}`, own: `Leader ${n}`,
  followers: 10_000 * n }));

/** The client's own TikTok account, read like any public one. */
export const OWN = { n: 9, handle: "demo.bakery", place: "", own: "Demo",
  followers: 2000 };

/** The provider's TikTok calls for the five leaders and the client. */
export const provider: Route = (r) => {
  const u = new URL(r.url);
  const h = u.searchParams.get("handle");
  const l = [...LEADERS, OWN].find((x) => x.handle === h);
  if (!l) return undefined;
  if (u.pathname === "/v1/tiktok/profile") return json(200, {
    success: true, credits_charged: 1, user: { nickname: l.own,
      verified: false }, stats: { followerCount: l.followers,
      followingCount: 30, heartCount: 9000, videoCount: 88 } });
  if (u.pathname !== "/v3/tiktok/profile/videos") return undefined;
  return json(200, { success: true, credits_charged: 1, has_more: false,
    aweme_list: Array.from({ length: 6 }, (_, i) => ({
      aweme_id: `7${l.n}${i}`, desc: "Fresh bread",
      create_time: Date.parse(`2026-11-${20 - i}T10:00:00Z`) / 1000,
      share_url: `https://www.tiktok.com/@${l.handle}/video/7${l.n}${i}`,
      statistics: { digg_count: 100 * l.n + i, comment_count: 5,
        play_count: 3000 * l.n, share_count: 7, collect_count: 3 } })) });
};

/** Google's text search: the five leaders as maps shows them. */
export const places: Route = (r) => r.url.includes("searchText")
  ? json(200, { places: LEADERS.map((l) => ({ id: l.place,
    displayName: { text: `Maps name ${l.n}` }, rating: 4.9 - l.n / 10,
    userRatingCount: 500, priceLevel: "PRICE_LEVEL_EXPENSIVE",
    businessStatus: "OPERATIONAL", websiteUri: "https://example.test/",
    types: ["cafe"] })) }) : undefined;

export type MadePlace = Place;

/** A task of the client for an agent, and its tool host. */
export async function toolsFor(ports: MarketingPorts, agent: string,
  readBytes = 40_000) {
  const flagger = marketingFlagger({ ...ports,
    classifier: marketingScriptedClassifier(() => undefined) });
  const host = marketingToolHost(ports, flagger, { readBytes });
  const step = { kind: "start", artifact: "client-brief", version: 1,
    period: PERIOD, by: agent, key: `k-${agent}` } as MarketingStep;
  const task = { id: marketingTaskId(CLIENT, step), client: CLIENT,
    agent: agent as never, artifact: "client-brief" as never,
    step: "start", version: 1, key: `k-${agent}`,
    todo: marketingTodoOf(step), builtFrom: [], period: PERIOD,
    state: "running" as const, createdAt: NOW } as MarketingTask;
  await ports.store.create(CLIENT, "task", task);
  return host.forRun({ client: CLIENT, agent: agent as never, task, step });
}
