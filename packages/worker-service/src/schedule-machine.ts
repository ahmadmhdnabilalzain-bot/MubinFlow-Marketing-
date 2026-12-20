// The scheduling and campaigns order's machine (LEDGER 4rw, 4re, 4sy):
// a verified payment writes the order's record once and, if the order's
// ports are joined, runs the clock for the client at once, so the plan
// and the calendar are made straight after payment. With no ports joined
// the order is paid and waits, and the client is told so. Pure over the
// records: the host hands the run.
import { queueClientMessage } from "./client-messages";
import type { JobEnv } from "./jobs";
import type { ServiceRecords } from "./records";
import { ORDERS, type ScheduleOrderRecord } from "./schedule-ports";
import * as say from "./schedule-order-texts";

/** The service id the sign-up sells this order as. */
export const SCHEDULE_SERVICE = "paid-social";
/** Platforms asked for until the intake names the client's own. */
export const DEFAULT_PLATFORMS = ["instagram", "facebook"];

export type Paid = { client: string; order: string; at: string;
  event: { id: string } };

/** The record a paid order starts with; the content order is the
 * client's first social content order, if one exists. */
export async function startRecord(records: ServiceRecords, p: Paid):
  Promise<ScheduleOrderRecord> {
  const key = `${p.client}/${p.order}`;
  const was = await records.get<ScheduleOrderRecord>(ORDERS, key);
  if (was) return was;
  const social = (await records.list<{ closed?: boolean }>("social-order"))
    .find((x) => x.key.startsWith(`${p.client}/`));
  const day = new Date(Date.parse(p.at) + 4 * 3_600_000).toISOString()
    .slice(0, 10);
  const rec: ScheduleOrderRecord = { platforms: DEFAULT_PLATFORMS,
    campaign: false, periodStart: day, periodDays: 30,
    contentOrder: social ? social.key.slice(p.client.length + 1) : "" };
  await records.put(ORDERS, key, rec);
  return rec;
}

export function scheduleMachine(e: JobEnv, joined: boolean,
  run: (client: string, at: string) => Promise<string[]>) {
  return { id: "campaigns",
    owns: (_c: string, _o: string, service: string) =>
      service === SCHEDULE_SERVICE,
    async paid(p: Paid): Promise<{ ok: boolean; first?: string;
      message?: string }> {
      await startRecord(e.records, p);
      const w = joined ? say.paidAndStarting() : say.paidAndWaiting();
      await queueClientMessage(e, { client: p.client, key:
        `schedule/${p.order}/paid`, kind: "stage", at: p.at, ...w });
      if (!joined) return { ok: true, message: "campaigns: paid; the "
        + "connection is not joined, so the service waits" };
      const ran = await run(p.client, p.at);
      return { ok: true, ...(ran[0] ? { first: ran[0] } : {}) };
    } };
}
