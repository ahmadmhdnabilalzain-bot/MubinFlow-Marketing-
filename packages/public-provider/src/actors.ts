// The actors, as data. Read on 2026-12-06 from each actor's page at
// https://apify.com/<owner>/<name>, its input schema at
// https://api.apify.com/v2/acts/<owner>~<name>/builds/default and the
// call's page https://docs.apify.com/api/v2/
// act-run-sync-get-dataset-items-post. Each actor is one Apify itself
// maintains (the platform's own "Maintained by Apify" label, with the
// widest use of its kind: users shown on the page are in `use`).
// Prices: a page may give more than one figure (a heading, a plan
// line, a text line). The table keeps the highest read, so that a
// bound is never under the bill; the others are in `figures`.
import type { MarketingPlatform } from "@payroll/contract";

export type ActorRole = "account" | "posts";
export type Actor = {
  id: string; // "owner~name", as the call's path takes it
  page: string; readAt: string;
  /** The fields the actor returns that this adapter maps. */
  returns: string[];
  /** Fields the platform's answer does not give, for notRead. */
  lacks: string[];
  /** Micro-dollars one result costs, the highest figure read. */
  microsPerResult: number; unit: string; figures: string;
  use: string; why: string;
};

const T = "https://apify.com/";
const R = "2026-12-06";

export type Served = Extract<MarketingPlatform,
  "tiktok" | "instagram" | "facebook">;
export const ACTORS: Readonly<Record<Served, Record<ActorRole, Actor>>> = {
  tiktok: {
    account: tiktok("account"), posts: tiktok("posts"),
  },
  instagram: {
    account: {
      id: "apify~instagram-profile-scraper", readAt: R,
      page: `${T}apify/instagram-profile-scraper`,
      returns: ["fullName", "followersCount", "followsCount",
        "postsCount", "verified", "private", "url"],
      lacks: [],
      microsPerResult: 2_600, unit: "profile",
      figures: "heading USD 1.60 per 1,000 profiles; free plan USD 2.60"
        + " per 1,000 results; starter USD 2.30 per 1,000 results",
      use: "322K users, 48K monthly (page, 2026-12-06)",
      why: "Apify's own; the widest-used profile reader for Instagram",
    },
    posts: {
      id: "apify~instagram-post-scraper", readAt: R,
      page: `${T}apify/instagram-post-scraper`,
      returns: ["id", "shortCode", "url", "type", "productType",
        "timestamp", "likesCount", "commentsCount", "videoViewCount",
        "videoPlayCount", "videoDuration", "caption", "displayUrl",
        "videoUrl"],
      lacks: [],
      microsPerResult: 2_700, unit: "post",
      figures: "heading USD 1.00 per 1,000 posts; free plan USD 2.70"
        + " per 1,000 results; starter USD 2.30 per 1,000 results",
      use: "169K users, 22K monthly (page, 2026-12-06)",
      why: "Apify's own; takes a date filter and a limit, which the"
        + " profile actor (latest 12 posts only) does not",
    },
  },
  facebook: {
    account: {
      id: "apify~facebook-pages-scraper", readAt: R,
      page: `${T}apify/facebook-pages-scraper`,
      returns: ["title", "pageName", "pageUrl", "followers", "likes"],
      lacks: ["following", "postCount", "verified"],
      microsPerResult: 12_000, unit: "page",
      figures: "heading USD 5.40 per 1,000 pages; text line USD 0.012"
        + " per page",
      use: "83K users, 9.9K monthly (page, 2026-12-06)",
      why: "Apify's own page reader for Facebook",
    },
    posts: {
      id: "apify~facebook-posts-scraper", readAt: R,
      page: `${T}apify/facebook-posts-scraper`,
      returns: ["postId", "url", "time", "text", "likes", "comments",
        "shares", "viewsCount", "media"],
      lacks: [],
      microsPerResult: 5_000, unit: "post",
      figures: "heading USD 2.00 per 1,000 posts; text line USD 0.005"
        + " per post; starter plan USD 4 per 1,000 posts",
      use: "153K users, 20K monthly (page, 2026-12-06)",
      why: "Apify's own; takes a date filter and a limit",
    },
  },
};

function tiktok(role: ActorRole): Actor {
  return {
    id: "clockworks~tiktok-profile-scraper", readAt: R,
    page: `${T}clockworks/tiktok-profile-scraper`,
    returns: role === "account"
      ? ["authorMeta.name", "authorMeta.nickName", "authorMeta.fans",
        "authorMeta.following", "authorMeta.video",
        "authorMeta.verified"]
      : ["id", "createTimeISO", "webVideoUrl", "text", "diggCount",
        "commentCount", "playCount", "shareCount", "collectCount",
        "videoMeta.duration", "isSlideshow", "mediaUrls"],
    lacks: [],
    microsPerResult: 5_000, unit: "result",
    figures: "heading USD 1.00 per 1,000 results; text line USD 5 per"
      + " 1,000 results; another line USD 0.30 per 1,000 posts",
    use: "73K users, 10K monthly (page, 2026-12-06)",
    why: "Maintained by Apify; one actor gives the account's counts and"
      + " its videos",
  };
}

/** Whole days between a table's day and `now`. */
export function ageDays(readAt: string, now: string): number {
  return Math.floor((Date.parse(now) - Date.parse(`${readAt}T00:00:00Z`))
    / 86_400_000);
}
