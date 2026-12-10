// Rate of rise from public posts, by the rule in
// skills/trend-analyst/frameworks/what-rising-means.md (read
// 2026-12-10): the ratio of this window to the window before it, of
// the same length, with the counts and the span beside it. Rising is
// a rate, never a size; a rate from too few posts is not given.
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";

const DAY = 86_400_000;
/** Fewest posts and creators a rate may rest on (same file). */
export const TREND_MIN_POSTS = 5;
export const TREND_MIN_CREATORS = 3;

export type TrendPostIn = { id?: string; at: string; creator: string;
  plays?: number };
export type TrendWindow = { from: string; to: string; posts: number;
  creators: number };
export type TrendRate = {
  ok: true;
  windowDays: number;
  current: TrendWindow;
  prior: TrendWindow;
  /** This window over the one before; null when the one before is
   * empty (new from nothing) or when there is too little to say. */
  ratio: number | null;
  /** The thing was absent in the window before. */
  fromNothing: boolean;
  enough: boolean;
  /** Why no rate is given, in words. */
  why?: string;
  /** True when both windows are whole weeks, so each holds the same
   * mix of weekdays. */
  sameWeekdays: boolean;
  /** Posts left out: no valid time, a repeat, or the client's. */
  skipped: number;
};
export type TrendRateCode = "invalid-request";
export type TrendRateAnswer = TrendRate | MarketingRefusal<TrendRateCode>;
export type TrendRateInput = { posts: TrendPostIn[]; now: string;
  windowDays?: number; /** Creator keys that are the client's own. */
  clientCreators?: string[] };

const iso = (ms: number) => new Date(ms).toISOString();
const median = (v: number[]): number => {
  const s = [...v].sort((a, b) => a - b), m = s.length >> 1;
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
};
export { median as trendMedian };

function windowOf(posts: { t: number; c: string }[], from: number,
  to: number): TrendWindow {
  const inside = posts.filter((p) => p.t >= from && p.t < to);
  return { from: iso(from), to: iso(to), posts: inside.length,
    creators: new Set(inside.map((p) => p.c)).size };
}

/** The rate of one thing from its posts. `now` ends the current
 * window (not included); the window before it is as long. */
export function trendRate(input: TrendRateInput): TrendRateAnswer {
  const now = Date.parse(input.now);
  const w = input.windowDays ?? 7;
  if (!Number.isFinite(now) || !Number.isInteger(w) || w < 1 || w > 90
    || !Array.isArray(input.posts)) return marketingRefuse(
    "invalid-request", "The time, the window and the posts must be valid.");
  const own = new Set(input.clientCreators ?? []);
  const seen = new Set<string>();
  const kept: { t: number; c: string }[] = [];
  for (const p of input.posts) {
    const t = Date.parse(p?.at);
    const dup = p?.id !== undefined && seen.has(p.id);
    if (p?.id !== undefined) seen.add(p.id);
    if (Number.isFinite(t) && !dup && p.creator && !own.has(p.creator)
      && t < now) kept.push({ t, c: p.creator });
  }
  const cur = windowOf(kept, now - w * DAY, now);
  const pri = windowOf(kept, now - 2 * w * DAY, now - w * DAY);
  return shape(w, cur, pri, input.posts.length - kept.length);
}

function shape(w: number, cur: TrendWindow, pri: TrendWindow,
  skipped: number): TrendRate {
  const enough = cur.posts + pri.posts >= TREND_MIN_POSTS
    && cur.creators >= TREND_MIN_CREATORS;
  const base = { ok: true as const, windowDays: w, current: cur,
    prior: pri, sameWeekdays: w % 7 === 0, skipped,
    fromNothing: pri.posts === 0 && cur.posts > 0 };
  if (!enough) return { ...base, ratio: null, enough, why: "not enough "
    + `to say: ${cur.posts + pri.posts} posts from ${cur.creators} `
    + `creators now; the least is ${TREND_MIN_POSTS} posts and `
    + `${TREND_MIN_CREATORS} creators` };
  if (pri.posts === 0) return { ...base, ratio: null, enough,
    why: "the window before had no posts: new from nothing, no ratio" };
  return { ...base, enough, ratio: Math.round(cur.posts / pri.posts
    * 100) / 100 };
}
