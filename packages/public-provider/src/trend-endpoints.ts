// The vendor's trend endpoints, as data. Read on 2026-12-10 from
// skills/scrapecreators (tiktok.md, other-platforms.md,
// recipes-trends.md, bulk-and-pagination.md). Every call is a GET
// with the key in the `x-api-key` header, as in endpoints.ts.
import type { Endpoint } from "./endpoints";

export type TrendKind = "tag" | "sound" | "feed" | "news";
export type TrendEndpoint = Endpoint & {
  /** The name of the query parameter that holds the asked term. */
  param: string;
  /** The vendor's name for the next-page parameter, if any. */
  cursor?: string;
};

/** The day the table was read; the price check in endpoints.ts
 * holds for this table too. */
export const TREND_READ_AT = "2026-12-10";
/** The most pages one trend read may take, whatever is asked. */
export const TREND_MAX_PAGES = 3;

export const TREND_ENDPOINTS: Readonly<Record<TrendKind,
TrendEndpoint>> = {
  // `hashtag` is given without the `#`; sorted locally by time, as
  // the vendor does not enforce `sort_by` (recipes-trends.md).
  tag: { path: "/v1/tiktok/search/hashtag", credits: 1,
    param: "hashtag", cursor: "cursor" },
  // `clipId` is the id in a sound's address.
  sound: { path: "/v1/tiktok/song/videos", credits: 1,
    param: "clipId", cursor: "cursor" },
  // `region` is required and sets the proxy: the feed is what is not
  // banned in that region.
  feed: { path: "/v1/tiktok/get-trending-feed", credits: 1,
    param: "region" },
  // Organic results with url, title, description; `region` is two
  // letters; page 1 to 11. Not a rank tracker, not a volume.
  news: { path: "/v1/google/search", credits: 1, param: "query",
    cursor: "page" },
};
