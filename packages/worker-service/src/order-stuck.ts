// A wait on our side that lasts is told to the account manager, once a
// step: what is missing and the way on. The client's own waits, the clock's
// and a read-back page (filed on the team's queue, team-matter.ts) are
// told elsewhere. A held row has its own alarm (order-held.ts).
import {
  marketingHeldAlarm, marketingToldCut,
} from "@payroll/marketing/marketing";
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
 * starts its time, and one long enough after raises the alarm. */
export async function waitLasts(e: JobEnv, s: Stuck): Promise<void> {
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
  const figures = `order ${s.order}, step ${s.st.step}: ${s.why}. `;
  const way = s.way ?? AGAIN;
  // the way on is never the part that is cut
  if (!await marketingHeldAlarm(e.host.ports.store, s.client,
    marketingToldCut(`stuck ${s.order} ${s.st.step}`, 80),
    `order ${s.order}`,
    `${marketingToldCut(figures, 399 - way.length)} ${way}`, s.at, "run")) {
    return; // not told: tried again on the next pass
  }
  await e.records.put("order-stuck", rk, { ...had, told: true });
}
