// An ads order is sold on a promise that comments and messages under its
// ads are read and answered (LEDGER 4uo). Where this server has no door
// for a platform that has them, that is said by name: by the start-up
// check read before going live, on the team's queue and by the crisis
// watch. Nothing is refused here: what is sold is the owner's choice.
import { openTeamRow } from "@payroll/contract";
import {
  ADS_REPLY_DOORS, type MarketingAdsForm,
} from "@payroll/contract";
import type { ServiceRecords } from "@payroll/marketing-worker-service";
import { releaseItem, TEAM_QUEUE, type QueueSource } from "./team-queue";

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

/** One matter on the team's queue for a running order whose promise
 * cannot be kept. It is released once the door is there or the order no
 * longer runs, and filed anew if the order runs again. */
export async function adsDoorRow(records: ServiceRecords, client: string,
  order: string, dark: readonly Platform[], at: string): Promise<void> {
  const id = `${client}/ads-door/${order}`;
  const had = await records.get<QueueSource>(TEAM_QUEUE, id);
  if (dark.length === 0) return releaseItem(records, id);
  const reasons = [`It promises that comments are read and answered, and `
    + `${adsUnreadWords(dark)}.`];
  const same = had?.status === "open";
  if (same && had.reasons?.[0] === reasons[0]) return;
  // an open matter stays that matter, with whoever has taken it
  await openTeamRow(records, id, { client, order, kind: "ads-door",
    seat: "ppc-specialist", status: "open", reasons, at: same ? had.at : at });
}
