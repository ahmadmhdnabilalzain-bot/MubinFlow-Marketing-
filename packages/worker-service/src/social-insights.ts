// The account's own best hours for the month's calendar (LEDGER 4wm):
// read from the posts and results kept for the order's account
// (`social-insights`, filled from Zernio's analytics); with fewer than
// 20 posts on a platform, its starting hours stay and are labelled so.
import {
  bestHours, type InsightPost,
} from "@payroll/marketing-connect-zernio";
import type { ServiceRecords } from "./records";
import type { Best } from "./social-calendar";

export const INSIGHTS = "social-insights";

/** The best hours the account's results give, or none. */
export async function bestHoursOf(r: ServiceRecords, client: string,
  order: string): Promise<Best | undefined> {
  const row = await r.get<{ posts: InsightPost[] }>(INSIGHTS,
    `${client}/${order}`);
  const best = row ? bestHours(row.posts) : {};
  return Object.keys(best).length ? best : undefined;
}
