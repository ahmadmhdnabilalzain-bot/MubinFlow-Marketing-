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
};

/** Permissions a reading needs, from the pages above. */
export const NEEDS = {
  instagram: ["instagram_basic", "instagram_manage_insights",
    "pages_read_engagement", "pages_show_list"],
  facebook: ["pages_show_list", "pages_read_engagement", "read_insights"],
} as const;

/** The operations that write or reach beyond reading here. */
export const NOT_OFFERED = ["publish", "removePost", "createCampaign",
  "updateCampaign", "createAudience", "activate", "pause",
  "setAccountLimit", "boost", "readSpend", "readInvoices",
  "listConversations", "reply", "moderate"] as const;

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
  const no = (operation: typeof NOT_OFFERED[number]):
  MarketingCapability => ({ ...base, operation, offered: false,
    limits: [] });
  return [reads("read"), reads("readResults"), ...NOT_OFFERED.map(no)];
}
