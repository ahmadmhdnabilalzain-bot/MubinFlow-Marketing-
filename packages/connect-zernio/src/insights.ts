// What the client's accounts did: totals for a range, read from
// Zernio's own store (synced about every 90 minutes), and the plain
// before-and-after the period report shows. Pure.
import { auth, ZERNIO_API, type Req } from "./rules";

export type Totals = { posts: number; reach: number; impressions: number;
  engagements: number; clicks: number;
  /** Absent when the answer holds none: Zernio gives `null` for the
   * followers of a whole range (read live 2026-12-21), never a zero. */
  followers?: number };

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

const rows_have = (rows: unknown, k: string) => (Array.isArray(rows)
  ? rows : []).some((r) => typeof ((r as { metrics?: Record<string,
  unknown> }).metrics ?? {})[k] === "number");

/** The rows' metrics, added up (a null metric is nothing, never a guess). */
export function readTotals(body: unknown): Totals {
  const rows = ((body as { data?: unknown } | null)?.data);
  const sum = (k: string) => (Array.isArray(rows) ? rows : []).reduce(
    (t: number, r) => t + num(((r as { metrics?: Record<string, unknown> })
      .metrics ?? {})[k]), 0);
  return { posts: sum("postCount"), reach: sum("reach"),
    impressions: sum("impressions"), engagements: sum("engagement"),
    clicks: sum("clicks"),
    ...(rows_have(rows, "followers") ? { followers: sum("followers") }
      : {}) };
}

/** The change of each figure, in per cent; null when there was none
 * before (a rate of nothing is not a number). */
export function change(before: Totals, after: Totals):
  Record<keyof Totals, number | null> {
  const out = {} as Record<keyof Totals, number | null>;
  for (const k of Object.keys(before) as (keyof Totals)[]) {
    const b = before[k], a = after[k];
    // a figure that was not read on either side has no change
    out[k] = b === undefined || a === undefined || b === 0 ? null
      : Math.round((a - b) / b * 1000) / 10;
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

/** One slot of the account's best times (Zernio v2 `PostMetricSlot`):
 * weekday 0 is Monday, the hour is in UTC, the engagement is the mean
 * of the slot's posts. */
export type BestSlot = { day_of_week: number; hour: number;
  avg_engagement: number; post_count: number };

/** The best times of a profile, for one platform. Docs: https://docs.
 * zernio.com/v2 (`GET /v2/metrics/posts`, openapi-v2.yaml
 * `getPostMetrics` and `PostMetricSlot`, read 2026-12-21): with
 * `groupBy=dayOfWeek,hour` each row is a slot `{ dayOfWeek (UTC, 1 is
 * Monday to 7), hour (UTC), postCount, metrics }`, the metrics summed
 * over the slot's posts. (v1's `/analytics/best-time` is the older
 * route, kept to 2027-03-07; its host is not the v2 base.) */
export const bestTimeRequest = (key: string, i: { profileId: string;
  platform: string }): Req => ({ method: "GET", headers: auth(key),
  url: `${ZERNIO_API}/metrics/posts?${new URLSearchParams({
    profileId: i.profileId, platform: i.platform,
    groupBy: "dayOfWeek,hour", metrics: "engagement" })}` });

/** The slots a reply holds that can be read; the rest are dropped. The
 * weekday is moved to 0 (Monday) to 6, and the engagement summed over
 * the slot is made the mean of its posts. */
export function readBestSlots(body: unknown): BestSlot[] {
  const rows = (body as { data?: unknown[] } | null)?.data ?? [];
  return rows.flatMap((r) => {
    const x = r as Record<string, unknown>;
    const d = x["dayOfWeek"], h = x["hour"], n = x["postCount"];
    if (typeof d !== "number" || typeof h !== "number"
      || typeof n !== "number" || !Number.isInteger(d) || d < 1 || d > 7
      || h < 0 || h > 23 || !Number.isInteger(h) || n <= 0) return [];
    const e = num(((x["metrics"] ?? {}) as Record<string, unknown>)
      ["engagement"]);
    return [{ day_of_week: d - 1, hour: h, avg_engagement: e / n,
      post_count: n }];
  });
}

/** Posts a platform needs before its own hours are trusted: the pack's
 * rule is 20 of the account's own (best-time-to-post.md). */
export const MIN_INSIGHT_POSTS = 20;

/** The two best Gulf hours of a platform from its slots: the hours with
 * the highest mean engagement across the week (weighted by posts), an
 * hour needing at least two posts. Under 20 posts in all: none, and
 * the starting hours stay. */
export function bestHours(slots: readonly BestSlot[]): string[] {
  const posts = slots.reduce((n, s) => n + s.post_count, 0);
  if (posts < MIN_INSIGHT_POSTS) return [];
  const by: Record<number, { e: number; n: number }> = {};
  for (const s of slots) {
    const g = (s.hour + 4) % 24; // UTC to Gulf, no daylight saving
    const t = by[g] ??= { e: 0, n: 0 };
    t.e += s.avg_engagement * s.post_count; t.n += s.post_count;
  }
  const ranked = Object.entries(by).filter(([, t]) => t.n >= 2)
    .map(([h, t]) => [Number(h), t.e / t.n] as const)
    .sort((a, b) => b[1] - a[1] || a[0] - b[0]);
  return ranked.length < 2 ? [] : ranked.slice(0, 2).map(([h]) =>
    `${String(h).padStart(2, "0")}:00`);
}
