// What the client's accounts did: totals for a range, read from
// Zernio's own store (synced about every 90 minutes), and the plain
// before-and-after the period report shows. Pure.
import { auth, ZERNIO_API, type Req } from "./rules";

export type Totals = { posts: number; reach: number; impressions: number;
  engagements: number; clicks: number; followers: number };

/** The account figures of a profile for a range. Docs: https://docs.
 * zernio.com/v2 (`GET /v2/metrics/accounts`, openapi-v2.yaml
 * `getAccountMetrics`, read 2026-12-21): `profileId`, `metrics` (names
 * from the catalog), `groupBy=none`, `granularity=total`, `fromDate`,
 * `toDate`; each row has `metrics`. (v1's `/analytics/dashboard` is
 * gone.) */
export const analyticsRequest = (key: string, i: { profileId: string;
  from: string; to: string }): Req => ({ method: "GET",
  headers: auth(key), url: `${ZERNIO_API}/metrics/accounts?${
    new URLSearchParams({ profileId: i.profileId, metrics:
      "postCount,reach,impressions,engagement,clicks,followers",
    groupBy: "none", granularity: "total", fromDate: i.from,
    toDate: i.to })}` });

const num = (v: unknown) => typeof v === "number" && Number.isFinite(v)
  && v >= 0 ? v : 0;

/** The rows' metrics, added up (a null metric is nothing, never a guess). */
export function readTotals(body: unknown): Totals {
  const rows = ((body as { data?: unknown } | null)?.data);
  const sum = (k: string) => (Array.isArray(rows) ? rows : []).reduce(
    (t: number, r) => t + num(((r as { metrics?: Record<string, unknown> })
      .metrics ?? {})[k]), 0);
  return { posts: sum("postCount"), reach: sum("reach"),
    impressions: sum("impressions"), engagements: sum("engagement"),
    clicks: sum("clicks"), followers: sum("followers") };
}

/** The change of each figure, in per cent; null when there was none
 * before (a rate of nothing is not a number). */
export function change(before: Totals, after: Totals):
  Record<keyof Totals, number | null> {
  const out = {} as Record<keyof Totals, number | null>;
  for (const k of Object.keys(before) as (keyof Totals)[]) {
    out[k] = before[k] === 0 ? null
      : Math.round((after[k] - before[k]) / before[k] * 1000) / 10;
  }
  return out;
}

const DAY = 864e5;
const dayOf = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** A period the client chose: `days` days from `start` (YYYY-MM-DD),
 * first day and last day (LEDGER 4nr: a plan is a period, not a month). */
export function periodRange(start: string, days: number):
  { from: string; to: string } {
  return { from: start,
    to: dayOf(Date.parse(`${start}T00:00:00Z`) + (days - 1) * DAY) };
}

/** The start of the period of the same length just before `start`. */
export const periodBefore = (start: string, days: number): string =>
  dayOf(Date.parse(`${start}T00:00:00Z`) - days * DAY);

/** One post of the account with its own results (4wm). */
export type InsightPost = { platform: string; publishedAt: string;
  engagements: number; reach: number };

/** The account's own posts, with their results, for a range. Docs:
 * https://docs.zernio.com/v2 (`GET /v2/metrics/posts`, `getPostMetrics`,
 * read 2026-12-21): `profileId`, `metrics`, `fromDate`, `toDate`; each
 * row has `platform`, `publishedAt` and `metrics`. One page (the first
 * `limit` rows). */
export const analyticsPostsRequest = (key: string, i: { profileId: string;
  from: string; to: string }): Req => ({ method: "GET",
  headers: auth(key), url: `${ZERNIO_API}/metrics/posts?${
    new URLSearchParams({ profileId: i.profileId, metrics:
      "engagement,reach", fromDate: i.from, toDate: i.to,
    limit: "100" })}` });

/** The posts a reply holds that can be read; the rest are dropped. */
export function readInsightPosts(body: unknown): InsightPost[] {
  const rows = (body as { data?: unknown[] } | null)?.data ?? [];
  return rows.flatMap((r) => {
    const x = r as Record<string, unknown>;
    const m = (x["metrics"] ?? {}) as Record<string, unknown>;
    const at = typeof x["publishedAt"] === "string"
      ? Date.parse(x["publishedAt"]) : NaN;
    if (typeof x["platform"] !== "string" || Number.isNaN(at)) return [];
    return [{ platform: x["platform"], publishedAt:
      new Date(at).toISOString(), engagements: num(m["engagement"]),
    reach: num(m["reach"]) }];
  });
}

/** Posts a platform needs before its own hours are trusted: the pack's
 * rule is 20 of the account's own (best-time-to-post.md). */
export const MIN_INSIGHT_POSTS = 20;

/** The two best Gulf hours of each platform with enough posts: the
 * hours whose posts earned the highest mean engagement per reach, an
 * hour needing at least two posts. A platform with fewer posts has no
 * entry: its starting hours stay. */
export function bestHours(posts: readonly InsightPost[]):
  Record<string, string[]> {
  const by: Record<string, InsightPost[]> = {};
  for (const p of posts) (by[p.platform] ??= []).push(p);
  const out: Record<string, string[]> = {};
  for (const [platform, rows] of Object.entries(by)) {
    if (rows.length < MIN_INSIGHT_POSTS) continue;
    const hours: Record<number, number[]> = {};
    for (const p of rows) {
      if (p.reach <= 0) continue;
      const h = new Date(Date.parse(p.publishedAt) + 4 * 3_600_000)
        .getUTCHours();
      (hours[h] ??= []).push(p.engagements / p.reach);
    }
    const ranked = Object.entries(hours).filter(([, v]) => v.length >= 2)
      .map(([h, v]) => [Number(h), v.reduce((a, b) => a + b, 0)
        / v.length] as const).sort((a, b) => b[1] - a[1] || a[0] - b[0]);
    if (ranked.length >= 2) {
      out[platform] = ranked.slice(0, 2).map(([h]) =>
        `${String(h).padStart(2, "0")}:00`);
    }
  }
  return out;
}
