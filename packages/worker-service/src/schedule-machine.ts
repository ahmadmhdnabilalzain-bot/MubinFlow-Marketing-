// The start of the scheduling that belongs to the content service
// (LEDGER 4ul, 4un): when the social content order is paid, the order's
// scheduling record is written once, with the same id as the content
// order, so the plan and the calendar follow at once. The ads service is
// a separate service with its own form and is not started from here.
import { queueClientMessage } from "./client-messages";
import type { JobEnv } from "./jobs";
import type { ServiceRecords } from "./records";
import { ORDERS, type ScheduleOrderRecord } from "./schedule-ports";
import * as say from "./schedule-order-texts";

/** Platforms asked for until the content intake names the client's own. */
export const DEFAULT_PLATFORMS = ["instagram", "facebook"];

export type Paid = { client: string; order: string; at: string };

/** The scheduling record of a paid content order, written once; the
 * scheduling order has the content order's own id. */
export async function openScheduling(e: JobEnv, p: Paid, joined: boolean):
  Promise<ScheduleOrderRecord> {
  const key = `${p.client}/${p.order}`;
  const was = await e.records.get<ScheduleOrderRecord>(ORDERS, key);
  if (was) return was;
  const day = new Date(Date.parse(p.at) + 4 * 3_600_000).toISOString()
    .slice(0, 10);
  const rec: ScheduleOrderRecord = { platforms: DEFAULT_PLATFORMS,
    campaign: false, periodStart: day, periodDays: 30,
    contentOrder: p.order };
  await e.records.put(ORDERS, key, rec);
  const w = joined ? say.paidAndStarting() : say.paidAndWaiting();
  await queueClientMessage(e, { client: p.client, key:
    `schedule/${p.order}/paid`, kind: "stage", at: p.at, ...w });
  return rec;
}
