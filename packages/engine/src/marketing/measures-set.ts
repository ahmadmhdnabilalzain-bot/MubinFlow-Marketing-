// The measures of one handle over a span, from what was stored of it:
// the figures an agent quotes, each with the count it rests on.
import {
  marketingDaysBetween, marketingEngagement, marketingGrowthPerWeek,
  marketingKindShare, marketingPostsPerWeek, marketingSummary,
  marketingViewsRate, type MarketingMeasure, type MarketingPostFigures,
  type MarketingSetSummary, type MarketingUnused,
} from "./measures";

/** A stored reading of an account. */
export type MarketingAccountReading = {
  readAt: string; followers?: number | undefined;
};

/** A stored reading of a post. */
export type MarketingPostReading = MarketingPostFigures & {
  id: string; readAt: string;
};

/** The measures of one handle for a span. */
export type MarketingHandleMeasures = {
  span: { since: string; until: string; days: number };
  posts: number; postsPerWeek: MarketingMeasure;
  postsPerWeekByKind: Record<string, MarketingMeasure>;
  kindShare: Record<string, MarketingMeasure>;
  engagement: MarketingSetSummary;
  viewsRate: MarketingSetSummary;
  growthPerWeek: MarketingMeasure;
  followers: number | null;
  notUsed: MarketingUnused[];
};

/** The latest reading of each post: one post counts once. */
function latest(posts: readonly MarketingPostReading[]) {
  const by = new Map<string, MarketingPostReading>();
  for (const p of posts) {
    const was = by.get(p.id);
    if (!was || p.readAt > was.readAt) by.set(p.id, p);
  }
  return [...by.values()];
}

function tally(list: MarketingUnused[], what: string, why: string, n: number) {
  if (n > 0) list.push({ what: `${what} (${n} posts)`, why });
}

/** Measures of one handle: posts a week, mix, engagement by the
 * latest followers figure, views, growth between the first and last
 * readings. Posts without the figures are left out and counted. */
export function marketingMeasuresOf(span: { since: string; until: string },
  accounts: readonly MarketingAccountReading[],
  stored: readonly MarketingPostReading[]): MarketingHandleMeasures {
  const days = marketingDaysBetween(span.since, span.until) + 1;
  const posts = latest(stored);
  const read = [...accounts].sort((a, b) => a.readAt < b.readAt ? -1 : 1);
  const first = read[0];
  const last = read[read.length - 1];
  const followers = last?.followers ?? null;
  const eng = posts.map((p) => marketingEngagement(p, followers ?? undefined));
  const views = posts.map((p) => marketingViewsRate(p, followers ?? undefined));
  const notUsed: MarketingUnused[] = [];
  tally(notUsed, "engagement", eng[0]?.why ?? "a figure is not given",
    eng.filter((m) => m.value === null).length);
  tally(notUsed, "views rate", "views or followers not given",
    views.filter((m) => m.value === null).length);
  const per = marketingPostsPerWeek(posts, days);
  return {
    span: { ...span, days }, posts: posts.length, postsPerWeek: per.all,
    postsPerWeekByKind: per.byKind, kindShare: marketingKindShare(posts),
    engagement: marketingSummary(eng.map((m) => m.value)),
    viewsRate: marketingSummary(views.map((m) => m.value)),
    growthPerWeek: first && last
      ? marketingGrowthPerWeek({ at: first.readAt,
        followers: first.followers }, { at: last.readAt,
        followers: last.followers })
      : { value: null, count: 0, unused: [],
        why: "no account reading was stored in the span" },
    followers, notUsed,
  };
}
