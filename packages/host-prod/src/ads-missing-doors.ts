// An ads order is sold on a promise that comments and messages under its
// ads are read and answered (LEDGER 4uo). Where this server has no door
// for a platform that has them, that is said by name: by the start-up
// check read before going live, on the team's row and by the crisis
// watch. Nothing is refused here: what is sold is the owner's choice.
import {
  ADS_REPLY_DOORS, type MarketingAdsForm,
} from "@payroll/contract";
import {
  marketingHeldAlarm, marketingHeldOver, type MarketingStore,
} from "@payroll/marketing/marketing";

type Platform = MarketingAdsForm["platforms"][number]["platform"];

const NAMES: Record<Platform, string> = { meta: "Meta", tiktok: "TikTok",
  google: "Google", youtube: "YouTube", snapchat: "Snapchat",
  linkedin: "LinkedIn", x: "X", reddit: "Reddit" };

/** Those of `on` with comments or messages this server cannot read. */
export const adsUnread = (doors: Partial<Record<Platform, unknown>>,
  on: readonly Platform[]): Platform[] => on.filter((p) =>
  (ADS_REPLY_DOORS[p].comment || ADS_REPLY_DOORS[p].message) && !doors[p]);

/** The promise that cannot be kept, in words. */
export const adsUnreadWords = (ps: readonly Platform[]) =>
  "comments and messages under ads on "
  + `${ps.map((p) => NAMES[p]).join(", ")} cannot be read on this server`;

/** The line read before going live; null once every promise can be
 * kept. It blocks nothing. */
export function adsGoingLive(
  doors: Partial<Record<Platform, unknown>>): string | null {
  const dark = adsUnread(doors,
    Object.keys(ADS_REPLY_DOORS) as Platform[]);
  return dark.length === 0 ? null : "before going live: an ads order "
    + "promises that comments are read and answered, and "
    + `${adsUnreadWords(dark)}.`;
}

/** One open team row for a running order whose promise cannot be kept;
 * it closes by itself once the door is there, or the order no longer
 * runs, and comes back if it runs again. */
export async function adsDoorRow(store: MarketingStore, client: string,
  order: string, dark: readonly Platform[], at: string): Promise<void> {
  const subject = `ads-door ${order}`.slice(0, 80);
  if (dark.length === 0) {
    await marketingHeldOver(store, client, subject,
      "nothing of this order is unread now", at);
    return;
  }
  const figures = `order ${order}: it promises that comments are read and `
    + `answered, and ${adsUnreadWords(dark)}.`;
  if (!await marketingHeldAlarm(store, client, subject, null,
    figures.slice(0, 400), at, "run", "account-manager", undefined,
    undefined, undefined, order)) {
    throw new Error(`no row could be raised on order ${order}`);
  }
}
