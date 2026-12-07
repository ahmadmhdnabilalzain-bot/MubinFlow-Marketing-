// What was read of LinkedIn's own pages, as data: addresses and the
// day read. Where a page was silent the connector says "not found";
// it does not fill the gap.
import type { MarketingCapability } from "@payroll/contract";

export const READ_ON = "2026-12-07";
const L = "https://learn.microsoft.com/en-us/linkedin";
const CM = `${L}/marketing/community-management`;
export const PAGE = {
  posts: `${CM}/shares/posts-api`,
  images: `${CM}/shares/images-api`,
  videos: `${CM}/shares/videos-api`,
  documents: `${CM}/shares/documents-api`,
  multi: `${CM}/shares/multiimage-post-api`,
  comments: `${CM}/shares/comments-api`,
  socialMeta: `${CM}/shares/social-metadata-api`,
  little: `${CM}/shares/little-text-format`,
  shareStats: `${CM}/organizations/share-statistics`,
  followerStats: `${CM}/organizations/follower-statistics`,
  pageStats: `${CM}/organizations/page-statistics`,
  acl: `${CM}/organizations/organization-access-control-by-role`,
  orgs: `${CM}/organizations/organization-lookup-api`,
  overview: `${CM}/community-management-overview`,
  access: `${L}/marketing/increasing-access`,
  version: `${L}/marketing/versioning`,
  rate: `${L}/shared/api-guide/concepts/rate-limits`,
  errors: `${L}/shared/api-guide/concepts/error-handling`,
  login: `${L}/shared/authentication/authorization-code-flow`,
  refresh: `${L}/shared/authentication/programmatic-refresh-tokens`,
  introspect: `${L}/shared/authentication/token-introspection`,
  terms: "https://www.linkedin.com/legal/l/api-terms-of-use",
};

/** Scopes by use, from the access page (read 2026-12-07). */
export const SCOPES = {
  /** Page statistics, follower statistics, access roles. */
  admin: "rw_organization_admin",
  /** Post, and read the Page's posts. */
  write: "w_organization_social", read: "r_organization_social",
  /** Comments, from the comments and social metadata pages. */
  commentWrite: "w_organization_social_feed",
  commentRead: "r_organization_social_feed",
} as const;
export const ALL_SCOPES: string[] = Object.values(SCOPES);

/** The kinds published, from the pages above. */
export const PUBLISHES = ["text", "image", "carousel", "infographic",
  "testimonial", "article", "short-video", "long-video"] as const;

const base = { platform: "linkedin" as const,
  holderConfirmsEachPost: false, consentsToAsk: [] as string[] };
const src = (page: string) => ({ page, date: READ_ON });
const lim = { name: "calls in 24 hours, development tier, for each app "
  + "(100 for each member)", value: 500, unit: "calls" };

/** The development tier: 100 calls in 24 hours for a member (the rate
 * limits page, read on READ_ON). A post may take more than one call. */
const MEMBER_QUOTA = { amount: 100, per: "day" as const,
  heldBy: "account" as const };

/** The capability records. */
export function capabilityRecords(): MarketingCapability[] {
  const on = (operation: string, page: string, more: object = {}) =>
    ({ ...base, operation, offered: true, source: src(page),
      limits: [lim], ...more }) as MarketingCapability;
  const no = (operation: string) => ({ ...base, operation,
    offered: false, limits: [] }) as MarketingCapability;
  const ask = { consentsToAsk: ["Allow us to read the figures of your "
    + "LinkedIn Page and its posts."] };
  return [on("read", PAGE.shareStats, ask),
    on("readResults", PAGE.shareStats, ask),
    ...PUBLISHES.map((contentKind) => on("publish", contentKind
      === "short-video" || contentKind === "long-video" ? PAGE.videos
      : contentKind === "carousel" ? PAGE.multi : PAGE.posts,
    { contentKind, quota: MEMBER_QUOTA, consentsToAsk: ["Allow us to "
      + "publish to your LinkedIn Page at the times you approve."] })),
    on("removePost", PAGE.posts), on("listConversations", PAGE.comments),
    on("reply", PAGE.comments), on("moderate", PAGE.comments),
    ...["createCampaign", "updateCampaign", "createAudience",
      "activate", "pause", "setAccountLimit", "boost", "readSpend",
      "readInvoices"].map(no)];
}
