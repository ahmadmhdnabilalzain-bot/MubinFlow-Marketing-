// What was read of Meta's own pages, as data: addresses and the date
// read, the permissions each reading needs, and the limits stated.
// Where a page was silent the connector says "not found", it does not
// fill the gap.
import type { MarketingCapability } from "@payroll/contract";

export const READ_ON = "2026-12-06";
const DOC = "https://developers.facebook.com/documentation";
export const PAGE = {
  account: `${DOC}/instagram-platform/api-reference/instagram-user/insights`,
  media: `${DOC}/instagram-platform/reference/instagram-media/insights`,
  discovery: `${DOC}/instagram-platform/instagram-graph-api/reference/`
    + "ig-user/business_discovery",
  changes: `${DOC}/instagram-platform/changelog`,
  pageInsights: `${DOC}/pages-api/platforminsights/page`,
  pageGone: `${DOC}/pages-api/platforminsights/page/deprecated-metrics`,
  limits: "https://developers.facebook.com/docs/graph-api/overview/"
    + "rate-limiting",
  igPublish: "https://developers.facebook.com/docs/instagram-platform/"
    + "content-publishing",
  fbPosts: "https://developers.facebook.com/docs/pages-api/posts",
  fbReels: "https://developers.facebook.com/docs/video-api/guides/"
    + "reels-publishing",
  igComments: "https://developers.facebook.com/docs/instagram-platform/"
    + "comment-moderation",
  fbComments: "https://developers.facebook.com/docs/graph-api/reference/"
    + "page-post/comments/",
  login: "https://developers.facebook.com/docs/facebook-login/guides/"
    + "advanced/manual-flow",
  longLived: "https://developers.facebook.com/docs/facebook-login/guides/"
    + "access-tokens/get-long-lived",
};

/** Permissions a reading needs, from the pages above. */
export const NEEDS = {
  instagram: ["instagram_basic", "instagram_manage_insights",
    "pages_read_engagement", "pages_show_list"],
  facebook: ["pages_show_list", "pages_read_engagement", "read_insights"],
} as const;

/** What writing needs, from the publishing and comment pages. */
export const NEEDS_WRITE = {
  instagram: ["instagram_content_publish", "instagram_manage_comments"],
  facebook: ["pages_manage_posts", "pages_manage_engagement",
    "publish_video"],
} as const;

/** The operations not offered here: a later unit builds them. */
export const NOT_OFFERED = ["createCampaign", "updateCampaign",
  "createAudience", "activate", "pause", "setAccountLimit", "boost",
  "readSpend", "readInvoices"] as const;

/** The kinds each platform publishes (the pages read). */
export const PUBLISHES = {
  instagram: ["image", "carousel", "short-video", "story"],
  facebook: ["text", "image", "carousel", "short-video", "long-video"],
} as const;

const READING = {
  instagram: [PAGE.account, PAGE.media, PAGE.discovery],
  facebook: [PAGE.pageInsights],
} as const;

/** The capability records of one platform. */
export function capabilityRecords(platform: "instagram" | "facebook"):
MarketingCapability[] {
  const source = { page: READING[platform][0], date: READ_ON };
  const base = { platform, holderConfirmsEachPost: false,
    consentsToAsk: [] as string[] };
  const reads = (operation: "read" | "readResults"):
  MarketingCapability => ({ ...base, operation, offered: true, source,
    limits: [{ name: "calls in 24 hours, for each impression",
      value: 4800, unit: "calls" }],
    consentsToAsk: [`Allow us to read the figures of your ${platform} `
      + "account and its posts."],
    ...(platform === "instagram" ? { retentionDays: 90 } : {}) });
  const no = (operation: typeof NOT_OFFERED[number] | "removePost"):
  MarketingCapability => ({ ...base, operation, offered: false,
    limits: [] });
  const on = (operation: "removePost" | "reply" | "moderate"
    | "listConversations", page: string): MarketingCapability => ({
    ...base, operation, offered: true, source: { page, date: READ_ON },
    limits: [] });
  return [reads("read"), reads("readResults"),
    ...publishRecords(platform), ...talk(platform, on),
    ...(platform === "instagram" ? [no("removePost")]
      : [on("removePost", PAGE.fbPosts)]), ...NOT_OFFERED.map(no)];
}

function publishRecords(platform: "instagram" | "facebook"):
MarketingCapability[] {
  const page = platform === "instagram" ? PAGE.igPublish : PAGE.fbPosts;
  return PUBLISHES[platform].map((contentKind) => ({ platform,
    operation: "publish" as const, contentKind, offered: true,
    source: { page: contentKind === "short-video" && platform
      === "facebook" ? PAGE.fbReels : page, date: READ_ON },
    limits: [{ name: platform === "instagram" ? "posts in 24 hours (read "
      + "from the account)" : contentKind === "short-video"
      ? "reels in 24 hours" : "calls", value: platform === "instagram"
      ? 50 : contentKind === "short-video" ? 30 : 4800,
    unit: platform === "instagram" || contentKind === "short-video"
      ? "posts" : "calls" }],
    holderConfirmsEachPost: false, consentsToAsk: [
      `Allow us to publish to your ${platform} account at the times you `
      + "approve."] }));
}

function talk(platform: "instagram" | "facebook", on: (
  o: "reply" | "moderate" | "listConversations", page: string) =>
MarketingCapability): MarketingCapability[] {
  const page = platform === "instagram" ? PAGE.igComments
    : PAGE.fbComments;
  return [on("listConversations", page), on("reply", page),
    on("moderate", page)];
}
