// What was read of Threads' own pages, as data: addresses and the date
// read, the limits stated. Where a page was silent the connector says
// so; it does not fill the gap.
import type { MarketingCapability } from "@payroll/contract";

export const READ_ON = "2026-12-10";
const D = "https://developers.facebook.com/documentation/threads";
export const PAGE = {
  posts: `${D}/posts`,
  publishing: `${D}/reference/publishing`,
  overview: `${D}/overview`,
  trouble: `${D}/troubleshooting`,
  user: `${D}/reference/user`,
  profiles: `${D}/threads-profiles`,
  /** Read 2026-12-23. */
  insights: `${D}/insights`,
};

/** What the page states, in one place. */
export const LIMITS = {
  /** Text posts; an emoji counts as its UTF-8 bytes. */
  textMax: 500, carouselMin: 2, carouselMax: 20, linksMax: 5,
  altMax: 1000, topicMax: 50, imageBytes: 8_000_000,
  videoBytes: 1_000_000_000, videoSeconds: 300,
  /** Posts in a rolling 24 hours; a carousel counts once. */
  postsPerDay: 250, deletesPerDay: 100,
};

/** The kinds published; no story, no long video (5 minutes at most:
 * a film that long is `short-video` here). */
export const PUBLISHES = ["text", "image", "carousel",
  "short-video"] as const;
const OFF = ["long-video", "story", "shoppable", "infographic",
  "testimonial", "interactive", "article", "customer-content"] as const;
export const NOT_OFFERED = ["createCampaign", "updateCampaign",
  "createAudience", "activate", "pause", "setAccountLimit", "boost",
  "readSpend", "readInvoices"] as const;

const base = { platform: "threads" as const,
  holderConfirmsEachPost: false, consentsToAsk: [] as string[] };
const src = (page: string) => ({ page, date: READ_ON });

/** The capability records of the platform. */
export function capabilityRecords(): MarketingCapability[] {
  const publish = (contentKind: typeof PUBLISHES[number]):
  MarketingCapability => ({ ...base, operation: "publish", contentKind,
    offered: true, source: src(PAGE.posts),
    quota: { amount: LIMITS.postsPerDay, per: "day", heldBy: "account" },
    limits: [{ name: "posts in a rolling 24 hours, for each profile",
      value: LIMITS.postsPerDay, unit: "posts" }],
    consentsToAsk: ["Allow us to publish to your Threads profile at "
      + "the times you approve."] });
  const off = (contentKind: typeof OFF[number]): MarketingCapability =>
    ({ ...base, operation: "publish", contentKind, offered: false,
      limits: [] });
  const no = (operation: typeof NOT_OFFERED[number]):
  MarketingCapability => ({ ...base, operation, offered: false,
    limits: [] });
  return [...PUBLISHES.map(publish), ...OFF.map(off),
    { ...base, operation: "removePost", offered: true,
      source: src(PAGE.publishing), limits: [{ name: "deletes in a "
        + "rolling 24 hours, for each profile",
      value: LIMITS.deletesPerDay, unit: "calls" }] },
    ...NOT_OFFERED.map(no)];
}
