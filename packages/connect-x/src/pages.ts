// What was read of X's own pages, as data: addresses and the date
// read, the limits stated. Where a page was silent the connector says
// "not found"; it does not fill the gap.
import type { MarketingCapability } from "@payroll/contract";

export const READ_ON = "2026-12-07";
const D = "https://docs.x.com";
export const PAGE = {
  create: `${D}/x-api/posts/create-post`,
  remove: `${D}/x-api/posts/delete-post`,
  upload: `${D}/x-api/media/upload-media`,
  chunked: `${D}/x-api/media/quickstart/media-upload-chunked`,
  metadata: `${D}/x-api/media/create-media-metadata`,
  mediaLimits: `${D}/x-api/media/quickstart/best-practices`,
  me: `${D}/x-api/users/get-my-user`,
  timeline: `${D}/x-api/users/get-posts`,
  search: `${D}/x-api/posts/search-recent-posts`,
  hide: `${D}/x-api/posts/hide-reply`,
  metrics: `${D}/x-api/fundamentals/metrics`,
  limits: `${D}/x-api/fundamentals/rate-limits`,
  pricing: `${D}/x-api/getting-started/pricing`,
  errors: `${D}/x-api/fundamentals/response-codes-and-errors`,
  code: `${D}/fundamentals/authentication/oauth-2-0/authorization-code`,
  token: `${D}/fundamentals/authentication/oauth-2-0/user-access-token`,
  agreement: `${D}/developer-terms/agreement`,
  guidelines: `${D}/developer-guidelines`,
};

/** Page addresses of each operation's source. */
const SOURCE = { read: PAGE.timeline, readResults: PAGE.timeline,
  removePost: PAGE.remove, listConversations: PAGE.search,
  reply: PAGE.create, moderate: PAGE.hide } as const;

/** What the connector's operations are, and are not. */
export const NOT_OFFERED = ["createCampaign", "updateCampaign",
  "createAudience", "activate", "pause", "setAccountLimit", "boost",
  "readSpend", "readInvoices"] as const;

/** The kinds published: X has no story kind, and `shoppable` and the
 * rest need pages that were not read. */
export const PUBLISHES = ["text", "image", "carousel", "short-video",
  "long-video"] as const;

const base = { platform: "x" as const, holderConfirmsEachPost: false,
  consentsToAsk: [] as string[] };
const src = (page: string) => ({ page, date: READ_ON });

/** The capability records of the platform. */
export function capabilityRecords(): MarketingCapability[] {
  const on = (operation: keyof typeof SOURCE, limits: {
    name: string; value: number; unit: string }[] = [],
  ask: string[] = []): MarketingCapability => ({ ...base, operation,
    offered: true, source: src(SOURCE[operation]), limits,
    consentsToAsk: ask });
  const publish = (contentKind: typeof PUBLISHES[number]):
  MarketingCapability => ({ ...base, operation: "publish", contentKind,
    offered: true, source: src(PAGE.create),
    // the page: 100 posts in 15 minutes for each user; the figure is
    // restated as 100 an hour, which is narrower than the page says
    quota: { amount: 100, per: "hour", heldBy: "account" },
    limits: [{ name: "posts in 15 minutes, for each user", value: 100,
      unit: "posts" }, { name: "posts in 24 hours, for the app",
      value: 10_000, unit: "posts" }],
    consentsToAsk: ["Allow us to publish to your X account at the "
      + "times you approve."] });
  const no = (operation: typeof NOT_OFFERED[number]):
  MarketingCapability => ({ ...base, operation, offered: false,
    limits: [] });
  const none = { ...base, operation: "publish" as const,
    contentKind: "story" as const, offered: false, limits: [] };
  return [on("read", [], ["Allow us to read the figures of your X "
    + "account and its posts."]), on("readResults"),
  ...PUBLISHES.map(publish), none,
  on("removePost", [{ name: "deletes in 15 minutes, for each user",
    value: 50, unit: "calls" }]),
  on("listConversations"), on("reply"), on("moderate"),
  ...NOT_OFFERED.map(no)];
}
