// The four rules of "rising", as written in
// skills/trend-analyst/frameworks/what-rising-means.md (read
// 2026-12-10). The rules are fixed before the data is read; a rule is
// met only when every part of its text holds, and a close miss is
// never rounded up. A rule with too little to read is a gap, not a
// zero. The posts rule and the strength rule read the same posts, so
// together they are one kind of source.
import { TREND_KIND_OF } from "@payroll/contract";
import { trendMedian } from "./trend-rate";
import type { TrendPostIn } from "./trend-rate";

const DAY = 86_400_000;
export type TrendKindOfSource = "search" | "posts" | "list";
export type TrendRuleName = "search" | "posts" | "list" | "strength";
export type TrendRuleResult = {
  rule: TrendRuleName; kind: TrendKindOfSource;
  state: "met" | "missed" | "gap";
  /** The figures the rule read, named, for the note to show. */
  figures: Record<string, number>;
  /** In words: how far a missed rule fell short, or why a gap. */
  note: string;
};
export const TREND_RULES = { searchRatio: 2.0, searchDaysAbove: 3,
  postsCreators: 3, postsEarlierMax: 1, listPlaces: 10,
  strengthRatio: 1.5, strengthMinPosts: 5 } as const;

const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
const r2 = (n: number) => Math.round(n * 100) / 100;

/** Search interest: the last 7 days' mean against the mean of the 28
 * days before, from one saved daily series (oldest first, 35 days or
 * more; the last 35 are read). Needs 2.0 and three days above. */
export function trendSearchRule(daily: number[]): TrendRuleResult {
  const base = { rule: "search" as const,
    kind: TREND_KIND_OF.search };
  if (daily.length < 35 || daily.some((n) => !Number.isFinite(n)
    || n < 0)) return { ...base, state: "gap", figures: {
    days: daily.length }, note: "a gap: the saved daily series needs "
    + "35 days of figures" };
  const s = daily.slice(-35), early = s.slice(0, 28), last = s.slice(28);
  const e = mean(early), l = mean(last);
  const above = last.filter((n) => n > e).length;
  if (e === 0) return { ...base, state: "gap", figures: { last7: r2(l),
    earlier28: 0 }, note: "a gap: the earlier mean is 0; low volumes "
    + "show as 0, so a jump from nothing proves nothing" };
  const ratio = r2(l / e);
  const met = l / e >= TREND_RULES.searchRatio
    && above >= TREND_RULES.searchDaysAbove;
  const short = r2(TREND_RULES.searchRatio - ratio);
  return { ...base, state: met ? "met" : "missed", figures: { ratio,
    last7: r2(l), earlier28: r2(e), daysAbove: above },
  note: met ? "met" : `missed: ratio ${ratio}`
    + (short > 0 ? `, ${short} short of 2.0` : " (met)")
    + `, ${above} days above (floor 3)` };
}

/** Public posts of named accounts: at least 3 distinct creators in
 * the last 14 days, none the client, and at most 1 post in the 28
 * days before those 14. */
export function trendPostsRule(posts: TrendPostIn[], now: string,
  clientCreators: string[] = []): TrendRuleResult {
  const base = { rule: "posts" as const,
    kind: TREND_KIND_OF.posts };
  const t = Date.parse(now);
  if (!Number.isFinite(t)) return { ...base, state: "gap", figures: {},
    note: "a gap: the time is not valid" };
  const own = new Set(clientCreators);
  const ok = posts.filter((p) => !own.has(p.creator)
    && Number.isFinite(Date.parse(p.at)));
  const at = (p: TrendPostIn) => Date.parse(p.at);
  const recent = ok.filter((p) => at(p) >= t - 14 * DAY && at(p) < t);
  const before = ok.filter((p) => at(p) >= t - 42 * DAY
    && at(p) < t - 14 * DAY);
  const creators = new Set(recent.map((p) => p.creator)).size;
  const met = creators >= TREND_RULES.postsCreators
    && before.length <= TREND_RULES.postsEarlierMax;
  return { ...base, state: met ? "met" : "missed", figures: { creators,
    recentPosts: recent.length, earlierPosts: before.length },
  note: met ? "met" : `missed: ${creators} creators in 14 days (floor `
    + `3), ${before.length} posts in the 28 days before (most 1)` };
}

/** A platform's own list, read by the caller: up at least 10 places in
 * 7 days, or new on the list. `then` null means not on the list. */
export function trendListRule(now: number | null, then: number | null,
  length: number): TrendRuleResult {
  const base = { rule: "list" as const,
    kind: TREND_KIND_OF.list };
  if (now === null || !(length > 0)) return { ...base, state: "missed",
    figures: { listLength: length }, note: "missed: not on the list now" };
  const up = then === null ? null : then - now;
  const met = then === null || (up as number) >= TREND_RULES.listPlaces;
  return { ...base, state: met ? "met" : "missed", figures: { rank: now,
    ...(then === null ? {} : { before: then, placesUp: up as number }),
    listLength: length },
  note: met ? (then === null ? "met: new on the list"
    : "met") : `missed: up ${up} places (floor 10)` };
}

/** Strength: the median of the thing's views over followers is at
 * least 1.5 times the same accounts' median for other posts. Fewer
 * than 5 posts: no rate is claimed. */
export function trendStrengthRule(thing: number[], others: number[]):
TrendRuleResult {
  const base = { rule: "strength" as const,
    kind: TREND_KIND_OF.strength };
  if (thing.length < TREND_RULES.strengthMinPosts || others.length < 1) {
    return { ...base, state: "gap", figures: { posts: thing.length },
      note: "a gap: fewer than 5 posts, no rate is claimed" };
  }
  const a = trendMedian(thing), b = trendMedian(others);
  const ratio = b > 0 ? r2(a / b) : 0;
  const met = b > 0 && a / b >= TREND_RULES.strengthRatio;
  return { ...base, state: met ? "met" : "missed", figures: { ratio,
    posts: thing.length }, note: met ? "met"
    : `missed: ${ratio} of the accounts' own median (floor 1.5)` };
}
