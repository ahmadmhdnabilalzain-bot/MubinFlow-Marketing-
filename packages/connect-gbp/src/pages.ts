// What was read of Google's own pages, as data: addresses and the day
// read, the limits stated, and the capability records. Where a page was
// silent the connector says "not found"; it does not fill the gap.
import type { MarketingCapability } from "@payroll/contract";

export const READ_ON = "2026-12-07";
const D = "https://developers.google.com/my-business";
const REST = `${D}/reference/rest/v4/accounts.locations`;
export const PAGE = {
  prereq: `${D}/content/prereqs`, limits: `${D}/content/limits`,
  posts: `${D}/content/posts-data`, postsRef: `${REST}.localPosts`,
  postCreate: `${REST}.localPosts/create`,
  postInsights: `${REST}.localPosts/reportInsights`,
  media: `${REST}.media`, upload: `${D}/content/upload-photos`,
  mediaCreate: `${REST}.media/create`,
  reviews: `${REST}.reviews`, reviewData: `${D}/content/review-data`,
  reviewReply: `${REST}.reviews/updateReply`,
  perf: `${D}/reference/performance/rest/v1/locations/`
    + "fetchMultiDailyMetricsTimeSeries",
  perfMetrics: `${D}/reference/performance/rest/v1/DailyMetric`,
  perfSeries: `${D}/reference/performance/rest/v1/TimeSeries`,
  oauth: `${D}/content/implement-oauth`,
  web: "https://developers.google.com/identity/protocols/oauth2/"
    + "web-server",
  accounts: `${D}/reference/accountmanagement/rest/v1/accounts/list`,
  locations: `${D}/reference/businessinformation/rest/v1/`
    + "accounts.locations/list",
  policies: `${D}/content/policies`, updates: `${D}/content/latest-updates`,
  known: `${D}/content/known-issues`,
};

/** The limits the limits page states for the Business Information
 * API, and 300 a minute for the others (page read 2026-12-07). */
export const LIMITS = { perMinute: 300, editsPerMinutePerProfile: 10,
  postReportMax: 100, reviewPage: 50 } as const;

/** Day metrics asked for, by Google's names today. */
export const DAY_METRICS = [
  "BUSINESS_IMPRESSIONS_DESKTOP_MAPS", "BUSINESS_IMPRESSIONS_DESKTOP_SEARCH",
  "BUSINESS_IMPRESSIONS_MOBILE_MAPS", "BUSINESS_IMPRESSIONS_MOBILE_SEARCH",
  "BUSINESS_DIRECTION_REQUESTS", "CALL_CLICKS", "WEBSITE_CLICKS",
  "MESSAGING_CLICKS", "BUSINESS_BOOKINGS", "BUSINESS_FOOD_MENU_CLICKS",
] as const;
/** Marked deprecated on the metric page: never asked for. */
export const DAY_GONE = ["BUSINESS_CONVERSATIONS",
  "BUSINESS_FOOD_ORDERS"] as const;

/** Operations this connector does not offer. */
export const NOT_OFFERED = ["moderate", "createCampaign",
  "updateCampaign", "createAudience", "activate", "pause",
  "setAccountLimit", "boost", "readSpend", "readInvoices"] as const;

/** Content kinds published, with the page for each. */
export const PUBLISHES = [
  { kind: "text", page: PAGE.posts }, { kind: "image", page: PAGE.posts },
  { kind: "short-video", page: PAGE.upload },
] as const;

/** The capability records of the platform. */
export function capabilityRecords(): MarketingCapability[] {
  const platform = "google-business-profile" as const;
  const base = { platform, holderConfirmsEachPost: false,
    consentsToAsk: [] as string[] };
  const quota = { amount: LIMITS.perMinute, per: "minute" as const,
    heldBy: "application" as const };
  const limits = [{ name: "requests a minute", value: LIMITS.perMinute,
    unit: "requests" }, { name: "edits a minute for each profile",
    value: LIMITS.editsPerMinutePerProfile, unit: "edits" }];
  const on = (operation: "removePost" | "reply" | "listConversations"
    | "read" | "readResults", page: string, ask = ""):
  MarketingCapability => ({ ...base, operation, offered: true, limits,
    quota, source: { page, date: READ_ON },
    consentsToAsk: ask ? [ask] : [] });
  const no = (operation: typeof NOT_OFFERED[number]):
  MarketingCapability => ({ ...base, operation, offered: false,
    limits: [] });
  const ask = "Allow us to read the figures of your Business Profile.";
  const post = PUBLISHES.map((p): MarketingCapability => ({ ...base,
    operation: "publish", contentKind: p.kind, offered: true, limits,
    quota, source: { page: p.page, date: READ_ON },
    consentsToAsk: ["Allow us to publish to your Business Profile at "
      + "the times you approve."] }));
  // the limits page: 10 edits a minute for each profile, which cannot
  // be raised: the account's own quota, beside the application's
  const profile: MarketingCapability = { ...base, operation: "publish",
    placement: "each-profile", offered: true, source: { page:
      PAGE.limits, date: READ_ON }, quota: { amount:
      LIMITS.editsPerMinutePerProfile, per: "minute", heldBy: "account" },
  limits: [{ name: "edits a minute for each profile", value:
    LIMITS.editsPerMinutePerProfile, unit: "edits" }],
  consentsToAsk: [] };
  return [on("read", PAGE.perf, ask), on("readResults", PAGE.perf, ask),
    ...post, profile, on("removePost", PAGE.postsRef),
    on("listConversations", PAGE.reviews), on("reply", PAGE.reviewReply,
      "Allow us to reply to your reviews, each reply with your say-so."),
    ...NOT_OFFERED.map(no)];
}
