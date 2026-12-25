// A step whose run ended held: the account manager is told by one alarm
// and the order rests. No retry and no time starts it again: only the
// answer to that alarm does, once.
import {
  marketingHeldAlarm, marketingToldCut,
} from "@payroll/marketing/marketing";
import type { JobEnv } from "./jobs";
import type { OrderRecord } from "./order-kind";
import type { JobResult } from "./types";

type HeldResult = Extract<JobResult, { code: "held" }>;

/** Raises the alarm of this hold and notes it on the order's record. */
export async function holdRun(e: JobEnv, client: string, order: string,
  rec: OrderRecord, r: HeldResult, at: string): Promise<void> {
  const job = r.held.order ?? order;
  // each hold has its own alarm, so an old answer releases nothing
  const subject = `${marketingToldCut(`run ${job} ${r.held.matter}`, 59)} `
    + at;
  if (!await marketingHeldAlarm(e.host.ports.store, client, subject,
    `job ${job}`, `job ${job}: ${r.message}`, at, "run")) {
    throw new Error(`no alarm could be raised on order ${order}`);
  }
  rec.held = subject;
}

/** True while the hold's alarm has no answer in words. */
export async function stillHeld(e: JobEnv, client: string,
  subject: string): Promise<boolean> {
  const got = await e.host.ports.store.get(client, "alarm",
    `talk-held/${subject}`);
  return !(got.ok && got.record.answer !== undefined);
}
