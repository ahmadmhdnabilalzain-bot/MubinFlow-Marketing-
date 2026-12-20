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
