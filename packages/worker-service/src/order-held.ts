// A step whose run ended held: the account manager is told by one alarm
// and the order rests. No retry and no time starts it again: only the
// answer to that alarm does, once.
import { marketingHeldAlarm } from "@payroll/marketing/marketing";
import type { JobEnv } from "./jobs";
import type { OrderRecord } from "./order-kind";
import type { JobResult } from "./types";

type HeldResult = Extract<JobResult, { code: "held" }>;

/** Raises the alarm of this hold and notes it on the order's record. */
export async function holdRun(e: JobEnv, client: string, order: string,
  rec: OrderRecord, r: HeldResult, at: string): Promise<void> {
  const job = r.held.order ?? order;
  // each hold has its own alarm, so an old answer releases nothing
  // the matter is told whole in the figures: a name too long leaves it out
  const named = `run ${job} ${r.held.matter} ${at}`;
  const subject = named.length <= 80 ? named : `run ${job} ${at}`;
  if (!await marketingHeldAlarm(e.host.ports.store, client, subject,
    `job ${job}`, `job ${job}: ${r.message}`, at, "run")) {
    throw new Error(`no alarm could be raised on order ${order}`);
  }
  rec.held = subject;
}

/** The answer in words to the hold's alarm; none while it still holds. */
export async function holdAnswer(e: JobEnv, client: string,
  subject: string) {
  const got = await e.host.ports.store.get(client, "alarm",
    `talk-held/${subject}`);
  return got.ok ? got.record.answer : undefined;
}
