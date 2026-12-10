// The vendor's endpoints, as data. Read on 2026-12-10 from
// skills/scrapecreators (instagram.md, tiktok.md, facebook.md,
// credits-and-costs.md). Direct route: every call is a GET with the
// key in the `x-api-key` header. A route through Firecrawl doubles
// the credits; this adapter does not use it.
import type { MarketingPlatform } from "@payroll/contract";

export type Served = Extract<MarketingPlatform,
  "tiktok" | "instagram" | "facebook">;
export type Role = "account" | "posts";
export type Endpoint = {
  path: string; credits: number;
  /** Not needed for a usable record: its failure is named, not fatal. */
  optional?: boolean;
};
export type Feed = Endpoint & {
  /** Fewest items a page is planned to hold (the cost is by page). */
  pageSize: number;
};
export type Table = {
  account: Endpoint[]; posts: Feed;
  /** Fields the platform's account answer does not give. */
  lacks: string[];
};

/** The day the table was read. */
export const READ_AT = "2026-12-10";
/** Micro-dollars one credit costs: USD 47 for 25,000 credits, the
 * dearest pack, rounded up so a bound is never under the bill. */
export const CREDIT_MICROS = 1_880;
/** The most pages one posts read may take, whatever is asked. */
export const MAX_PAGES = 12;

export const ENDPOINTS: Readonly<Record<Served, Table>> = {
  tiktok: {
    account: [{ path: "/v1/tiktok/profile", credits: 1 }],
    posts: { path: "/v3/tiktok/profile/videos", credits: 1,
      pageSize: 20 },
    lacks: [],
  },
  instagram: {
    account: [{ path: "/v1/instagram/profile", credits: 1 },
      { path: "/v1/instagram/profile/post-count", credits: 1,
        optional: true }],
    posts: { path: "/v2/instagram/user/posts", credits: 1,
      pageSize: 12 },
    lacks: [],
  },
  facebook: {
    account: [{ path: "/v1/facebook/profile", credits: 1 }],
    posts: { path: "/v1/facebook/profile/posts", credits: 1,
      pageSize: 3 },
    lacks: ["following", "postCount", "verified"],
  },
};

/** Whole days between a table's day and `now`. */
export function ageDays(readAt: string, now: string): number {
  return Math.floor((Date.parse(now) - Date.parse(`${readAt}T00:00:00Z`))
    / 86_400_000);
}
