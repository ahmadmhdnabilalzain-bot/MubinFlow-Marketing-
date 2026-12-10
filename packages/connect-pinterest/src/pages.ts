// What was read of Pinterest's own pages, as data: addresses and the
// date read, the limits stated. Where a page was silent the connector
// says "not found"; it does not fill the gap.
import type { MarketingCapability } from "@payroll/contract";

export const READ_ON = "2026-12-10";
const D = "https://developers.pinterest.com/docs";
export const PAGE = {
  createPin: `${D}/api/v5/pins-create/`,
  deletePin: `${D}/api/v5/pins-delete/`,
  createBoard: `${D}/api/v5/boards-create/`,
  listBoards: `${D}/api/v5/boards-list/`,
  registerMedia: `${D}/api/v5/media-create/`,
  getMedia: `${D}/api/v5/media-get/`,
  account: `${D}/api/v5/user_account-get/`,
  guide: `${D}/api-features/creating-boards-and-pins/`,
  limits: `${D}/reference/rate-limits/`,
};

/** The kinds published: a Pin is an image or a video. The other kinds
 * have no page read that offers them. */
export const PUBLISHES = ["image", "short-video"] as const;

/** Not offered: the pages read show no call for them. */
export const NOT_PUBLISHED = ["carousel", "text", "long-video", "story",
  "shoppable", "infographic", "interactive", "testimonial", "article",
  "customer-content"] as const;

/** A capability record of this platform (the contract's platform list
 * does not hold `pinterest` yet; a test checks each against the schema
 * with the id swapped). */
export type PinCapability = Omit<MarketingCapability, "platform"> & {
  platform: "pinterest";
};

const base = { platform: "pinterest" as const,
  holderConfirmsEachPost: false, consentsToAsk: [] as string[] };
const src = (page: string) => ({ page, date: READ_ON });

/** The capability records of the platform. */
export function capabilityRecords(): PinCapability[] {
  const publish = (contentKind: typeof PUBLISHES[number]): PinCapability =>
    ({ ...base, operation: "publish", contentKind, offered: true,
      source: src(PAGE.createPin),
      // the page: standard access 100 a minute for each user and app
      // (org_write); trial access 300 a day for each app
      quota: { amount: 100, per: "minute", heldBy: "account" },
      limits: [{ name: "writes a minute, standard access, per user",
        value: 100, unit: "calls" }, { name: "writes a day, trial access",
        value: 300, unit: "calls" }],
      consentsToAsk: ["Allow us to publish Pins to your Pinterest "
        + "account at the times you approve."] });
  const no = (contentKind: typeof NOT_PUBLISHED[number]): PinCapability =>
    ({ ...base, operation: "publish", contentKind, offered: false,
      limits: [] });
  const off = (operation: PinCapability["operation"]): PinCapability =>
    ({ ...base, operation, offered: false, limits: [] });
  return [...PUBLISHES.map(publish), ...NOT_PUBLISHED.map(no),
    { ...base, operation: "removePost", offered: true,
      source: src(PAGE.deletePin), limits: [{ name: "writes a minute, "
        + "standard access, per user", value: 100, unit: "calls" }] },
    ...(["read", "readResults", "readSpend", "readInvoices", "reply",
      "moderate", "listConversations", "createCampaign", "updateCampaign",
      "createAudience", "activate", "pause", "setAccountLimit",
      "boost"] as const).map(off)];
}
