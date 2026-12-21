// What the client's accounts did: totals for a range, read from
// Zernio's own store (synced about every 90 minutes), and the plain
// before-and-after the period report shows. Pure.
import { auth, ZERNIO_API, type Req } from "./rules";

export type Totals = { posts: number; reach: number; impressions: number;
  engagements: number; clicks: number; followers: number };

export const analyticsRequest = (key: string, i: { profileId: string;
  from: string; to: string }): Req => ({ method: "GET",
  headers: auth(key), url: `${ZERNIO_API}/analytics/dashboard?${
    new URLSearchParams({ profileId: i.profileId, fromDate: i.from,
      toDate: i.to })}` });

const num = (v: unknown) => typeof v === "number" && Number.isFinite(v)
  && v >= 0 ? v : 0;

export function readTotals(body: unknown): Totals {
  const t = (body as { totals?: Record<string, unknown> } | null)?.totals
    ?? {};
  return { posts: num(t.posts), reach: num(t.reach),
    impressions: num(t.impressions), engagements: num(t.engagements),
    clicks: num(t.clicks), followers: num(t.followers) };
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

/** One slot of the account's best times (Zernio: `slots` of
 * `GET /v1/analytics/best-time`): weekday 0 is Monday, the hour is in
 * UTC, the engagement is the mean of likes, comments, shares and saves. */
export type BestSlot = { day_of_week: number; hour: number;
  avg_engagement: number; post_count: number };

const V1 = "https://api.zernio.com/v1";

/** The best times of a profile, for one platform. Read at
 * docs.zernio.com/analytics/get-best-time-to-post.md on 2026-12-21:
 * `GET /v1/analytics/best-time`, query `platform`, `profileId`,
 * `accountId`, `source`. v1 is supported to 2027-03-07; its v2 twin is
 * `GET /v2/metrics/posts` with `groupBy=dayOfWeek,hour`. The host
 * `api.zernio.com/v1` follows the v2 base we already use (the page
 * gives the path only). */
export const bestTimeRequest = (key: string, i: { profileId: string;
  platform: string }): Req => ({ method: "GET", headers: auth(key),
  url: `${V1}/analytics/best-time?${new URLSearchParams({
    profileId: i.profileId, platform: i.platform })}` });

/** The slots a reply holds that can be read; the rest are dropped. */
export function readBestSlots(body: unknown): BestSlot[] {
  const rows = (body as { slots?: unknown[] } | null)?.slots ?? [];
  return rows.flatMap((r) => {
    const x = r as Record<string, unknown>;
    const d = x["day_of_week"], h = x["hour"];
    if (typeof d !== "number" || typeof h !== "number" || d < 0 || d > 6
      || h < 0 || h > 23 || !Number.isInteger(h)) return [];
    return [{ day_of_week: d, hour: h, avg_engagement: num(
      x["avg_engagement"]), post_count: num(x["post_count"]) }];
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
