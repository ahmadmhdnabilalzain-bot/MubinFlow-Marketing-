// The start of the scheduling that belongs to the content service
// (LEDGER 4ul, 4un): when the social content order is paid, the order's
// scheduling record is written once, with the same id as the content
// order, so the plan and the calendar follow at once. The ads service is
// a separate service with its own form and is not started from here.
import { queueClientMessage } from "./client-messages";
import type { JobEnv } from "./jobs";
import type { ServiceRecords } from "./records";
import {
  FORM, ORDERS, type FormPlatforms, type ScheduleOrderRecord,
} from "./schedule-ports";
import { canonPlatform } from "@payroll/marketing-connect-zernio";
import * as say from "./schedule-order-texts";

export type Paid = { client: string; order: string; at: string;
  /** The order's own period (4uo); without it, the payment day. */
  period?: { start: string; days: number } };

/** The scheduling record of a paid content order, written once; the
 * scheduling order has the content order's own id. */
export async function openScheduling(e: JobEnv, p: Paid, joined: boolean):
  Promise<ScheduleOrderRecord> {
  const key = `${p.client}/${p.order}`;
  const was = await e.records.get<ScheduleOrderRecord>(ORDERS, key);
  if (was) return was;
  const day = p.period?.start ?? new Date(Date.parse(p.at)
    + 4 * 3_600_000).toISOString().slice(0, 10);
  // the platforms are the ones the client ticked in the form (4uk); with
  // no form filed there are none, and the order asks for no account
  const form = await e.records.get<FormPlatforms>(FORM, key);
  const rec: ScheduleOrderRecord = { platforms: (form?.platforms ?? [])
    .map((x) => canonPlatform(x.platform)),
    campaign: false, periodStart: day, periodDays: p.period?.days ?? 30,
    contentOrder: p.order };
  await e.records.put(ORDERS, key, rec);
  const w = joined ? say.paidAndStarting() : say.paidAndWaiting();
  await queueClientMessage(e, { client: p.client, key:
    `schedule/${p.order}/paid`, kind: "stage", at: p.at, ...w });
  return rec;
}
