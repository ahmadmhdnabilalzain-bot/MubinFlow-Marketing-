// What was read of TikTok's own pages, as data: addresses and the
// date read, the scopes each operation needs, and the limits stated.
// Where a page was silent the connector says "not found"; it does not
// fill the gap. Every page is under https://developers.tiktok.com/doc/
// and was read on the day below.
import type { MarketingCapability } from "@payroll/contract";

export const READ_ON = "2026-12-07";
const DOC = "https://developers.tiktok.com/doc/";
export const PAGE = {
  direct: `${DOC}content-posting-api-reference-direct-post`,
  photo: `${DOC}content-posting-api-reference-photo-post`,
  upload: `${DOC}content-posting-api-reference-upload-video`,
  creator: `${DOC}content-posting-api-reference-query-creator-info`,
  status: `${DOC}content-posting-api-reference-get-video-status`,
  media: `${DOC}content-posting-api-media-transfer-guide`,
  rules: `${DOC}content-sharing-guidelines`,
  login: `${DOC}login-kit-web`,
  tokens: `${DOC}oauth-user-access-token-management`,
  code: `${DOC}oauth-get-a-user-access-token`,
  refresh: `${DOC}oauth-refresh-a-user-access-token`,
  revoke: `${DOC}oauth-revoke-a-user-access-token`,
  user: `${DOC}tiktok-api-v2-get-user-info`,
  list: `${DOC}tiktok-api-v2-video-list`,
  query: `${DOC}tiktok-api-v2-video-query`,
  limits: `${DOC}tiktok-api-v2-rate-limit`,
  scopes: `${DOC}tiktok-api-scopes`,
  review: `${DOC}app-review-guidelines`,
};

/** Scopes a reading needs, and writing needs (the scopes page). */
export const NEEDS_READ = ["user.info.basic", "user.info.profile",
  "user.info.stats", "video.list"] as const;
export const NEEDS_WRITE = ["video.publish", "video.upload"] as const;

/** Kinds the connector publishes: a film, one photo, several. */
export const PUBLISHES = ["short-video", "image", "carousel"] as const;
/** What no page read shows how to do. */
export const NOT_OFFERED = ["removePost", "reply", "moderate",
  "listConversations", "createCampaign", "updateCampaign",
  "createAudience", "activate", "pause", "setAccountLimit", "boost",
  "readSpend", "readInvoices"] as const;

/** Why each is not offered, in words a person can read. */
export const WHY: Record<typeof NOT_OFFERED[number], string> = {
  removePost: "the scope video.manage names deleting a post, but no "
    + "page read shows the call: not found",
  reply: "no page read offers comments to a creator's app: not found",
  moderate: "no page read offers comments to a creator's app: not found",
  listConversations: "no page read offers comments to a creator's "
    + "app: not found",
  createCampaign: "paid campaigns are another product (TikTok ads)",
  updateCampaign: "paid campaigns are another product (TikTok ads)",
  createAudience: "paid campaigns are another product (TikTok ads)",
  activate: "paid campaigns are another product (TikTok ads)",
  pause: "paid campaigns are another product (TikTok ads)",
  setAccountLimit: "paid campaigns are another product (TikTok ads)",
  boost: "paid campaigns are another product (TikTok ads)",
  readSpend: "paid campaigns are another product (TikTok ads)",
  readInvoices: "paid campaigns are another product (TikTok ads)",
};

const limit = (name: string, value: number, unit: string) =>
  ({ name, value, unit });

/** The capability records of TikTok. */
export function capabilityRecords(): MarketingCapability[] {
  const base = { platform: "tiktok" as const, consentsToAsk:
    [] as string[], holderConfirmsEachPost: false };
  const src = (page: string) => ({ page, date: READ_ON });
  const reads = (operation: "read" | "readResults"):
  MarketingCapability => ({ ...base, operation, offered: true,
    source: src(PAGE.list), limits: [limit("requests a minute for each "
      + "of user info and video list", 600, "requests")],
    consentsToAsk: ["Allow us to read your TikTok profile figures and "
      + "the figures of your public videos."] });
  const publish = (contentKind: typeof PUBLISHES[number]):
  MarketingCapability => ({ ...base, operation: "publish", contentKind,
    offered: true, source: src(contentKind === "short-video"
      ? PAGE.direct : PAGE.photo),
    // the pages: about 15 direct posts a day for each creator
    quota: { amount: 15, per: "day", heldBy: "account" },
    limits: [limit("starts of a post a minute for each user token", 6,
      "requests"), limit("posts a day for each creator, shared by every "
      + "app (typical)", 15, "posts"),
    limit("photos in one post", 35, "photos")],
    consentsToAsk: ["Allow us to post to your TikTok account at the "
      + "times you approve, with the privacy, comment and disclosure "
      + "choices you make."] });
  const no = (operation: typeof NOT_OFFERED[number]):
  MarketingCapability => ({ ...base, operation, offered: false,
    limits: [] });
  const kinds = ["story", "text", "long-video"] as const;
  return [reads("read"), reads("readResults"),
    ...PUBLISHES.map(publish), ...NOT_OFFERED.map(no),
    ...kinds.map((contentKind): MarketingCapability => ({ ...base,
      contentKind, offered: false, limits: [] }))];
}
