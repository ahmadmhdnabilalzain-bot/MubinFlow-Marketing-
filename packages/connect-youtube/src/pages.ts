// What was read of Google's own pages, as data: addresses and the date
// read, the scopes each use needs, the quota costs and limits stated.
// Where a page was silent the connector says "not found", it does not
// fill the gap. All pages were read on 2026-12-07.
import type {
  MarketingCapability, MarketingContentKind,
} from "@payroll/contract";

export const READ_ON = "2026-12-07";
const D = "https://developers.google.com/youtube";
export const PAGE = {
  insert: `${D}/data/reference/rest/v3/videos/insert`,
  resumable: `${D}/v3/guides/using_resumable_upload_protocol`,
  thumbnails: `${D}/data/reference/rest/v3/thumbnails/set`,
  videosList: `${D}/data/reference/rest/v3/videos/list`,
  videosDelete: `${D}/data/reference/rest/v3/videos/delete`,
  channels: `${D}/data/reference/rest/v3/channels/list`,
  playlistItems: `${D}/data/reference/rest/v3/playlistItems/list`,
  threads: `${D}/data/reference/rest/v3/commentThreads/list`,
  commentInsert: `${D}/data/reference/rest/v3/comments/insert`,
  moderation: `${D}/data/reference/rest/v3/comments/setModerationStatus`,
  commentDelete: `${D}/data/reference/rest/v3/comments/delete`,
  quota: `${D}/v3/determine_quota_cost`,
  audits: `${D}/v3/guides/quota_and_compliance_audits`,
  analytics: `${D}/analytics/reference/reports/query`,
  channelReports: `${D}/analytics/channel_reports`,
  auth: `${D}/v3/guides/auth/server-side-web-apps`,
  errors: `${D}/data/reference/rest/v3/errors`,
  policies: `${D}/terms/developer-policies`,
  shorts: "https://support.google.com/youtube/answer/10059070",
} as const;

export const SCOPE = {
  upload: "https://www.googleapis.com/auth/youtube.upload",
  manage: "https://www.googleapis.com/auth/youtube.force-ssl",
  read: "https://www.googleapis.com/auth/youtube.readonly",
  analytics: "https://www.googleapis.com/auth/yt-analytics.readonly",
} as const;

/** What the connector asks the client to grant, and what each is for. */
export const NEEDS = [SCOPE.upload, SCOPE.manage, SCOPE.read,
  SCOPE.analytics] as const;

/** Quota units each call costs (the quota page; videos.insert and
 * search.list have buckets of their own, 1 per call). */
export const COST = {
  "videos.insert": 1, "thumbnails.set": 50, "videos.delete": 50,
  "videos.list": 1, "channels.list": 1, "playlistItems.list": 1,
  "commentThreads.list": 1, "comments.insert": 50,
  "comments.setModerationStatus": 50, "comments.delete": 50,
} as const;
/** Default daily allowances (the quota page). */
export const ALLOWANCE = { uploads: 100, otherUnits: 10_000 } as const;

const OFF: MarketingContentKind[] = ["carousel", "image", "customer-content",
  "text", "infographic", "interactive", "testimonial", "article", "story",
  "shoppable"];

/** The operations not offered here. */
export const NOT_OFFERED = ["createCampaign", "updateCampaign",
  "createAudience", "activate", "pause", "setAccountLimit", "boost",
  "readSpend", "readInvoices"] as const;

const base = { platform: "youtube" as const, holderConfirmsEachPost: false,
  consentsToAsk: [] as string[] };
const src = (page: string) => ({ page, date: READ_ON });
const quota = (amount: number) => ({ amount, per: "day" as const,
  heldBy: "application" as const });

/** The capability records of YouTube. */
export function capabilityRecords(): MarketingCapability[] {
  const reads = (operation: "read" | "readResults"):
  MarketingCapability => ({ ...base, operation, offered: true,
    source: src(PAGE.analytics), quota: quota(ALLOWANCE.otherUnits),
    limits: [{ name: "units a day, all calls but uploads and search",
      value: ALLOWANCE.otherUnits, unit: "units" }],
    consentsToAsk: ["Allow us to read the figures of your YouTube "
      + "channel and its videos."] });
  const film = (contentKind: MarketingContentKind): MarketingCapability => ({
    ...base, operation: "publish", contentKind, offered: true,
    source: src(PAGE.insert), quota: quota(ALLOWANCE.uploads),
    limits: [{ name: "uploads a day for the project",
      value: ALLOWANCE.uploads, unit: "calls" }, { name: "cover (units)",
      value: COST["thumbnails.set"], unit: "units" }],
    consentsToAsk: ["Allow us to upload videos to your YouTube channel "
      + "at the times you approve."] });
  const off = (contentKind: MarketingContentKind): MarketingCapability => ({
    ...base, operation: "publish", contentKind, offered: false,
    limits: [] });
  const on = (operation: "removePost" | "listConversations" | "reply"
    | "moderate", page: string, units: number): MarketingCapability => ({
    ...base, operation, offered: true, source: src(page),
    limits: [{ name: "units for each call", value: units, unit: "units" }],
    ...(operation === "removePost" ? {} : { consentsToAsk: [
      "Allow us to read and answer the comments on your videos."] }) });
  const no = (operation: typeof NOT_OFFERED[number]): MarketingCapability =>
    ({ ...base, operation, offered: false, limits: [] });
  return [reads("read"), reads("readResults"),
    film("short-video"), film("long-video"), ...OFF.map(off),
    on("removePost", PAGE.videosDelete, COST["videos.delete"]),
    on("listConversations", PAGE.threads, COST["commentThreads.list"]),
    on("reply", PAGE.commentInsert, COST["comments.insert"]),
    on("moderate", PAGE.moderation, COST["comments.setModerationStatus"]),
    ...NOT_OFFERED.map(no)];
}
