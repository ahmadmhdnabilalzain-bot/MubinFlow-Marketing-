// What each platform's `results` answer holds, read as it is (the
// connectors' own pages, read 2026-12-07), made into our figures. A
// figure the platform has no way to give is "not given" with the reason;
// a day or a post it did not list is absent. Nothing is made up.
import type {
  MarketingDayFigure, MarketingFigureValue, MarketingPostFigure,
} from "@payroll/contract";

type Json = Record<string, any>;
type Given<K extends string> = Partial<Record<K, number>>;

/** What a platform's answer gave. */
export type PlatformShape = {
  /** Days the platform lists, with the figures it gave for each. */
  days: { day: string; figures: Given<MarketingDayFigure> }[];
  /** Posts the platform lists, with their figures. */
  posts: { id: string; figures: Given<MarketingPostFigure> }[];
  /** True where the platform gives totals as of now, never by day. */
  totalsOnly: boolean;
  /** Why a figure is not given by this platform, by name. */
  why: Partial<Record<MarketingDayFigure | MarketingPostFigure, string>>;
};

/** Platforms whose answer is totals and a list of posts, not days. */
export const MARKETING_TOTALS_ONLY = ["tiktok", "x"] as const;
export const marketingIsTotalsOnly = (p: string) =>
  (MARKETING_TOTALS_ONLY as readonly string[]).includes(p);

const num = (v: unknown): number | undefined =>
  typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : undefined;
const arr = (v: unknown): Json[] => Array.isArray(v) ? v : [];

/** Copies each named figure the row holds, as a count. */
function take<K extends string>(row: Json | undefined,
  names: Record<string, K>): Given<K> {
  const out: Given<K> = {};
  for (const [from, to] of Object.entries(names)) {
    const v = num(row?.[from]);
    if (v !== undefined) out[to] = v;
  }
  return out;
}

const META_DAY = { reach: "reach", views: "views", profile_views:
  "profileVisits", total_interactions: "interactions",
profile_links_taps: "linkTaps", followers: "followers" } as const;
const META_POST = { reach: "reach", views: "views", likes: "likes",
  comments: "comments", shares: "shares", saved: "saves",
  total_interactions: "interactions" } as const;
const YT_DAY = { views: "views", likes: "likes", comments: "comments",
  shares: "shares" } as const;
const YT_POST = { viewCount: "views", likeCount: "likes",
  commentCount: "comments" } as const;
const LI_SHARE = { impressions: "views", uniqueImpressions: "reach",
  likes: "likes", comments: "comments", shares: "shares" } as const;
const LI_POST = LI_SHARE;
const SNAP = { VIEWS: "views", SHARES: "shares" } as const;
const GBP_POST = { LOCAL_POST_VIEWS_SEARCH: "views",
  LOCAL_POST_ACTIONS_CALL_TO_ACTION: "linkTaps" } as const;
const X_POST = { impressions: "views", likes: "likes", replies: "comments",
  reposts: "shares", bookmarks: "saves" } as const;
const TT_POST = { view_count: "views", like_count: "likes",
  comment_count: "comments", share_count: "shares" } as const;
// Threads' insights page: replies are comments, reposts are shares
const TH = { views: "views", likes: "likes", replies: "comments",
  reposts: "shares" } as const;
const thDays = (d: Json) => arr(d.days).map((r) => ({
  day: String(r.day), figures: take(r.figures, TH) }));
const GBP_VIEWS = ["BUSINESS_IMPRESSIONS_DESKTOP_MAPS",
  "BUSINESS_IMPRESSIONS_DESKTOP_SEARCH", "BUSINESS_IMPRESSIONS_MOBILE_MAPS",
  "BUSINESS_IMPRESSIONS_MOBILE_SEARCH"];

const idOf = (v: unknown) => typeof v === "string" || typeof v === "number"
  ? String(v) : undefined;

function metaDays(d: Json) {
  return arr(d.days).map((r) => ({ day: String(r.day),
    figures: take(r.figures, META_DAY) }));
}
const ytDays = (d: Json) => arr(d.days).map((r) => ({ day: String(r.day),
  figures: take(r, YT_DAY) }));
const liDays = (d: Json) => arr(d.days).map((r) => {
  const f = take(r.shares, LI_SHARE);
  const v = num(r.pageViews?.views);
  return { day: String(r.day), figures: { ...f,
    ...(v === undefined ? {} : { profileVisits: v }) } };
});
const snapDays = (d: Json) => arr(d.days).map((r) => ({
  day: String(r.day), figures: take(r.figures, SNAP) }));
function gbpDays(d: Json) {
  return arr(d.days).map((r) => {
    const f: Given<MarketingDayFigure> = {};
    const parts = GBP_VIEWS.map((k) => num(r.figures?.[k]));
    if (parts.every((x) => x !== undefined)) {
      f.views = (parts as number[]).reduce((a, b) => a + b, 0);
    }
    const taps = num(r.figures?.WEBSITE_CLICKS);
    if (taps !== undefined) f.linkTaps = taps;
    return { day: String(r.day), figures: f };
  });
}

function posts(platform: string, d: Json):
  { id: string; figures: Given<MarketingPostFigure> }[] {
  const out: { id: string; figures: Given<MarketingPostFigure> }[] = [];
  const add = (id: unknown, figures: Given<MarketingPostFigure>) => {
    const i = idOf(id);
    if (i !== undefined) out.push({ id: i, figures });
  };
  if (platform === "instagram" || platform === "facebook") {
    for (const p of arr(d.posts)) add(p.id, take(p.figures, META_POST));
  } else if (platform === "youtube") {
    for (const p of arr(d.posts)) add(p.id, take(p, YT_POST));
  } else if (platform === "linkedin") {
    for (const p of arr(d.posts)) add(p.id, take(p, LI_POST));
  } else if (platform === "snapchat") {
    for (const p of arr(d.spotlights ?? d.posts)) add(p.id, snapPost(p));
  } else if (platform === "google-business-profile") {
    for (const p of arr(d.posts)) add(p.name, take(p.figures, GBP_POST));
  } else if (platform === "threads") {
    for (const p of arr(d.posts)) add(p.id, take(p.figures, TH));
  } else if (platform === "x") {
    for (const p of arr(d.posts)) add(p.id, take(p, X_POST));
  } else if (platform === "tiktok") {
    for (const p of arr(d.videos)) add(p.id, take(p, TT_POST));
  }
  return out;
}

/** A Spotlight's figures: the sum of the days its answer lists. */
function snapPost(p: Json): Given<MarketingPostFigure> {
  const out: Given<MarketingPostFigure> = {};
  for (const [from, to] of Object.entries(SNAP)) {
    const v = arr(p.days).map((r) => num(r.figures?.[from]));
    if (v.length > 0 && v.every((x) => x !== undefined)) {
      out[to as "views" | "shares"] = (v as number[])
        .reduce((a, b) => a + b, 0);
    }
  }
  return out;
}

/** What a platform answers, read as its connector's pages give it. */
export function marketingShapeOf(platform: string, data: unknown):
  PlatformShape {
  const d = (data ?? {}) as Json;
  const why: PlatformShape["why"] = {};
  const totalsOnly = marketingIsTotalsOnly(platform);
  const byPlatform: Record<string, (x: Json) => PlatformShape["days"]> = {
    instagram: metaDays, facebook: metaDays, youtube: ytDays,
    linkedin: liDays, snapchat: snapDays, "google-business-profile": gbpDays,
    threads: thDays };
  const days = totalsOnly ? [] : (byPlatform[platform]?.(d) ?? []);
  if (totalsOnly) {
    why.reach = `${platform} gives account totals as of now, never by day`;
  }
  return { days, posts: posts(platform, d), totalsOnly, why };
}

/** The reason a figure is "not given", for the platform, or the
 * platform's own words where it said them. */
export function marketingWhyNotGiven(platform: string, figure: string,
  said: readonly { what: string; why: string }[] | undefined): string {
  const words = figure.replace(/([A-Z])/g, " $1").toLowerCase();
  const hit = (said ?? []).find((n) => typeof n?.what === "string"
    && n.what.toLowerCase().includes(words));
  return typeof hit?.why === "string" ? hit.why.slice(0, 280)
    : `${platform} gives no ${words} by day`;
}

/** A day's figures with every name present: given, or "not given". */
export function marketingFullDay(platform: string,
  given: Given<MarketingDayFigure>, names: readonly MarketingDayFigure[],
  said?: readonly { what: string; why: string }[]):
  Record<MarketingDayFigure, MarketingFigureValue> {
  const out = {} as Record<MarketingDayFigure, MarketingFigureValue>;
  for (const n of names) {
    const v = given[n];
    out[n] = v !== undefined ? v
      : { notGiven: marketingWhyNotGiven(platform, n, said) };
  }
  return out;
}

/** A post's figures with every name present. */
export function marketingFullPost(platform: string,
  given: Given<MarketingPostFigure>, names: readonly MarketingPostFigure[],
  said?: readonly { what: string; why: string }[]):
  Record<MarketingPostFigure, MarketingFigureValue> {
  const out = {} as Record<MarketingPostFigure, MarketingFigureValue>;
  for (const n of names) {
    const v = given[n];
    out[n] = v !== undefined ? v
      : { notGiven: marketingWhyNotGiven(platform, n, said) };
  }
  return out;
}
