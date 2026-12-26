// A wait on our side that lasts is told to the account manager, once a
// step: what is missing and the way on. The client's own waits, the clock's
// and a read-back page (filed on the team's queue, team-matter.ts) are
// told elsewhere. A held row has its own alarm (order-held.ts).
import { marketingHeldAlarm } from "@payroll/marketing/marketing";
import { logError } from "./error-log";
import type { JobEnv } from "./jobs";
import { waitedFor } from "./order-waiting";
import type { OrderState } from "./types";

/** Shorter waits pass by themselves. */
const LASTS_MINUTES = 60;

const AGAIN = "Put right what is named; the step is tried again on its own.";
export const AFTER_TALK = "Delivery waits until that talk is confirmed.";

export type Stuck = { client: string; order: string; st: OrderState;
  why: string; at: string; way?: string };

/** True where the wait is the client's, the clock's, or told already. */
const elsewhere = (s: Stuck) => {
  const { who } = waitedFor(s.st, s.why);
  return (who !== "team" && who !== "owner" && s.way === undefined)
    || s.why.includes("held-by-read-back");
};

/** Call each time the order is found waiting: the first call of a step
 * starts its time, and one long enough after raises the alarm. A telling
 * that fails never holds up the order: the next pass tries again. */
export async function waitLasts(e: JobEnv, s: Stuck): Promise<void> {
  await told(e, s).catch((x: unknown) =>
    logError(x, { client: s.client, job: "order-stuck" }));
}

async function told(e: JobEnv, s: Stuck): Promise<void> {
  if (elsewhere(s)) return;
  const rk = `${s.client}/${s.order}`;
  const had = await e.records.get<{ step: string; since: string;
    told?: boolean }>("order-stuck", rk);
  if (had?.step !== s.st.step) {
    await e.records.put("order-stuck", rk, { step: s.st.step, since: s.at });
    return;
  }
  const minutes = (Date.parse(s.at) - Date.parse(had.since)) / 60_000;
  if (had.told || minutes < LASTS_MINUTES) return;
  if (!await marketingHeldAlarm(e.host.ports.store, s.client,
    `stuck ${s.order} ${s.st.step}`, `order ${s.order}`,
    `order ${s.order}, step ${s.st.step}: ${s.why}. ${s.way ?? AGAIN}`,
    s.at, "stuck", "run")) {
    return; // not told: tried again on the next pass
  }
  await e.records.put("order-stuck", rk, { ...had, told: true });
}
