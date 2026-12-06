// Measures of public figures, computed here and never by an agent's
// arithmetic. Each answers a value (or "not known"), the count it
// rests on and what it could not use. A figure that is missing is
// never read as nought, and nothing is divided by nought.

/** What a measure could not use, and why. */
export type MarketingUnused = { what: string; why: string };

/** A measure: `value` is null when it is not known, and `why` says. */
export type MarketingMeasure = {
  value: number | null; count: number; unused: MarketingUnused[];
  why?: string;
};

/** The figures of a post the measures read. */
export type MarketingPostFigures = {
  kind?: string | undefined; postedAt?: string | undefined;
  likes?: number | undefined; comments?: number | undefined;
  views?: number | undefined; shares?: number | undefined;
  saves?: number | undefined;
};

const finite = (n: unknown): n is number =>
  typeof n === "number" && Number.isFinite(n);
const given = (n: unknown): n is number => finite(n) && n >= 0;

function unknown(why: string, unused: MarketingUnused[] = []):
  MarketingMeasure {
  return { value: null, count: 0, unused, why };
}

/** A rate of a post over a base (followers, reach), or not known. */
function over(top: number, base: unknown, parts: number,
  unused: MarketingUnused[], name: string): MarketingMeasure {
  if (!given(base) || base === 0) {
    return unknown(`no ${name} figure to divide by`, unused);
  }
  return { value: top / base, count: parts, unused };
}

/** Engagement of a post by followers: likes and comments, with shares
 * and saves where given, over followers. Without likes or comments
 * the post is not measured: a part is never assumed to be nought. */
export function marketingEngagement(p: MarketingPostFigures,
  followers: number | undefined): MarketingMeasure {
  const unused: MarketingUnused[] = [];
  if (!given(p.likes)) unused.push({ what: "likes", why: "not given" });
  if (!given(p.comments)) {
    unused.push({ what: "comments", why: "not given" });
  }
  if (unused.length > 0) {
    return unknown("a part of the interactions is not given", unused);
  }
  let top = (p.likes as number) + (p.comments as number);
  let parts = 2;
  for (const k of ["shares", "saves"] as const) {
    const v = p[k];
    if (given(v)) { top += v; parts += 1; }
    else unused.push({ what: k, why: "not given" });
  }
  return over(top, followers, parts, unused, "followers");
}

/** Engagement of a post by reach, where reach is known. */
export function marketingEngagementByReach(p: MarketingPostFigures,
  reach: number | undefined): MarketingMeasure {
  const m = marketingEngagement(p, 1);
  if (m.value === null) return m;
  return over(m.value, reach, m.count, m.unused, "reach");
}

/** Views of a film over followers. */
export function marketingViewsRate(p: MarketingPostFigures,
  followers: number | undefined): MarketingMeasure {
  if (!given(p.views)) {
    return unknown("views are not given", [{ what: "views",
      why: "not given" }]);
  }
  return over(p.views, followers, 1, [], "followers");
}

const DAY_MS = 86_400_000;

/** Whole and part days between two dates or times; 0 if unreadable. */
export function marketingDaysBetween(from: string, to: string): number {
  const a = Date.parse(from);
  const b = Date.parse(to);
  return Number.isNaN(a) || Number.isNaN(b) ? 0 : (b - a) / DAY_MS;
}

type Kinded = readonly { kind?: string | undefined }[];

/** Posts a week over a span of days, all and by kind. */
export function marketingPostsPerWeek(
  posts: Kinded, spanDays: number):
  { all: MarketingMeasure; byKind: Record<string, MarketingMeasure> } {
  if (!finite(spanDays) || spanDays <= 0) {
    const no = unknown("the span is not a positive number of days");
    return { all: no, byKind: {} };
  }
  const weeks = spanDays / 7;
  const kinds = new Map<string, number>();
  for (const p of posts) {
    const k = p.kind ?? "other";
    kinds.set(k, (kinds.get(k) ?? 0) + 1);
  }
  const byKind: Record<string, MarketingMeasure> = {};
  for (const [k, n] of kinds) {
    byKind[k] = { value: n / weeks, count: n, unused: [] };
  }
  return { all: { value: posts.length / weeks, count: posts.length,
    unused: [] }, byKind };
}

/** The share of each kind among the posts; they sum to one. */
export function marketingKindShare(posts: Kinded):
  Record<string, MarketingMeasure> {
  const kinds = new Map<string, number>();
  for (const p of posts) {
    const k = p.kind ?? "other";
    kinds.set(k, (kinds.get(k) ?? 0) + 1);
  }
  const out: Record<string, MarketingMeasure> = {};
  for (const [k, n] of kinds) {
    out[k] = { value: n / posts.length, count: n, unused: [] };
  }
  return out;
}

/** The median and the best of a set, with the count they rest on. A
 * set of fewer than five says so beside its median. */
export type MarketingSetSummary = {
  median: number | null; best: number | null; count: number;
  fewerThanFive: boolean; note?: string;
};

/** The fewest values a median is trusted on. */
export const MARKETING_MIN_SET = 5;

/** The median and the best (the largest) of the usable values. */
export function marketingSummary(values: readonly unknown[]):
  MarketingSetSummary {
  const v = values.filter(finite).sort((a, b) => a - b);
  const n = v.length;
  if (n === 0) {
    return { median: null, best: null, count: 0, fewerThanFive: true,
      note: "no usable value: not known" };
  }
  const mid = n >> 1;
  const median = n % 2 === 1 ? v[mid] as number
    : ((v[mid - 1] as number) + (v[mid] as number)) / 2;
  const few = n < MARKETING_MIN_SET;
  return { median, best: v[n - 1] as number, count: n,
    fewerThanFive: few,
    ...(few ? { note: `only ${n} usable: read the median with care` }
      : {}) };
}

/** Growth of followers a week, from two readings of one account. */
export function marketingGrowthPerWeek(
  a: { at: string; followers?: number | undefined },
  b: { at: string; followers?: number | undefined }): MarketingMeasure {
  const unused: MarketingUnused[] = [];
  if (!given(a.followers) || !given(b.followers)) {
    return unknown("a reading has no followers figure", [{
      what: "followers", why: "not given in both readings" }]);
  }
  const days = marketingDaysBetween(a.at, b.at);
  if (days <= 0) return unknown("the readings are not on two days");
  return { value: ((b.followers - a.followers) / days) * 7, count: 2,
    unused };
}

/** A client's measure against the leaders' median and best. A gap
 * above nought means the client is ahead. */
export type MarketingGap = {
  toMedian: number | null; toBest: number | null; leaders: number;
  why?: string;
};

/** The gap of a client's measure to the leaders' median and best. */
export function marketingGap(client: number | null | undefined,
  leaders: MarketingSetSummary): MarketingGap {
  if (!finite(client)) {
    return { toMedian: null, toBest: null, leaders: leaders.count,
      why: "the client's own measure is not known" };
  }
  if (leaders.median === null || leaders.best === null) {
    return { toMedian: null, toBest: null, leaders: 0,
      why: "no leader's measure is known" };
  }
  return { toMedian: client - leaders.median,
    toBest: client - leaders.best, leaders: leaders.count };
}
