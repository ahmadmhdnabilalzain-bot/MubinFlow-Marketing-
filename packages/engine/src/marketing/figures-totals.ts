// A platform that gives only totals: the account's followers as of the
// reading, and each listed video's counts. A day's views, likes,
// comments and shares are the difference between two readings, video by
// video, and are marked as derived with both readings named.
import type { MarketingReadTotals } from "@payroll/contract";

type Json = Record<string, any>;
type Video = MarketingReadTotals["videos"][number];
const num = (v: unknown): number | undefined =>
  typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : undefined;

/** The totals an answer holds: TikTok's `account` and `videos`, X's
 * `account` and `posts` (their own names, read as they are). */
export function marketingTotalsOf(platform: string, data: unknown):
  MarketingReadTotals | undefined {
  const d = (data ?? {}) as Json;
  const list: Json[] = platform === "tiktok" ? d.videos : d.posts;
  if (!Array.isArray(list)) return undefined;
  const names = platform === "tiktok"
    ? { views: "view_count", likes: "like_count",
      comments: "comment_count", shares: "share_count" }
    : { views: "impressions", likes: "likes", comments: "replies",
      shares: "reposts" };
  const videos: Video[] = list.slice(0, 100).flatMap((v) => {
    const id = typeof v?.id === "string" || typeof v?.id === "number"
      ? String(v.id) : undefined;
    if (!id) return [];
    const one: Video = { id };
    for (const [k, from] of Object.entries(names)) {
      const n = num(v[from]);
      if (n !== undefined) one[k as "views"] = n;
    }
    return [one];
  });
  const f = num(platform === "tiktok" ? d.account?.follower_count
    : d.account?.followers);
  return { ...(f === undefined ? {} : { followers: f }), videos };
}

const FIGURES = ["views", "likes", "comments", "shares"] as const;
type Fig = (typeof FIGURES)[number];

/** What the difference of two readings gives, and why not where it
 * cannot be given. */
export type Difference = { given: Partial<Record<Fig, number>>;
  why: Partial<Record<Fig, string>> };

/** The day's counts: for each video in the later reading, what it gained
 * since the earlier one (all of it, for a video the earlier one did not
 * list). A count missing in either reading, or one that fell, is not
 * given. */
export function marketingDifference(prev: MarketingReadTotals,
  now: MarketingReadTotals): Difference {
  const before = new Map(prev.videos.map((v) => [v.id, v]));
  const given: Difference["given"] = {}, why: Difference["why"] = {};
  for (const f of FIGURES) {
    let sum = 0, bad: string | undefined;
    for (const v of now.videos) {
      const a = v[f], b = before.get(v.id)?.[f];
      if (a === undefined) { bad = `video ${v.id} has no ${f} count`; break; }
      if (before.has(v.id) && b === undefined) {
        bad = `video ${v.id} had no ${f} count in the earlier reading`;
        break;
      }
      const gain = a - (b ?? 0);
      if (gain < 0) { bad = `the ${f} of video ${v.id} fell`; break; }
      sum += gain;
    }
    if (bad) why[f] = `${bad}, so the difference is not given`;
    else given[f] = sum;
  }
  return { given, why };
}
