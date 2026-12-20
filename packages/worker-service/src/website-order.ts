// The website order as a job of the clock. Each tick it reads where an
// order stands and runs the automatic steps through the flow's own
// functions (the port), one after another, until the order needs the
// client. A step the client takes is never "waiting on an operator":
// the client is told what is needed, reminded after 3 and 7 days, and
// after 14 days the order is parked, with a message each time. Every
// change of stage queues one plain message. Paid steps ask the spend
// rule first; a refusal holds the step and asks the client to pay.
import { dateAfter, queueClientMessage } from "./client-messages";
import { runSlot, type JobEnv, type JobRan } from "./jobs";
import type { JobRow } from "./jobs-table";
import {
  daysFor, isClientStep, PAID_STEPS, stretch,
} from "./order-steps";
import * as say from "./order-texts";
import type { JobResult, OrderState } from "./types";

export type OrderRecord = {
  step: string; since: string; level: 0 | 1 | 2 | 3; parked: boolean;
  done?: boolean;
};

export const REMIND_DAYS = [3, 7, 14] as const;
const MAX_STEPS = 12;
const day = (ms: number) => ms / 86_400_000;

const tell = (e: JobEnv, client: string, key: string, at: string,
  kind: string, w: say.Words) =>
  queueClientMessage(e, { client, key, kind, at, ...w });

/** The message for the order arriving at a step. */
async function announce(e: JobEnv, client: string, order: string,
  st: OrderState, at: string) {
  const key = `order/${order}/${st.step}`;
  if (isClientStep(st.step)) {
    const by = dateAfter(at, 1 + daysFor(stretch(st.ahead ?? [])));
    await tell(e, client, key, at, "stage", say.needsYou(st.step, by));
    return;
  }
  const by = dateAfter(at, daysFor(stretch([st.step, ...(st.ahead ?? [])])));
  await tell(e, client, key, at, "stage", say.working(st.step, by));
}

/** Reminders and parking for an order that waits on the client. */
async function wait(e: JobEnv, client: string, order: string,
  rec: OrderRecord, at: string): Promise<JobRan["state"]> {
  if (rec.parked) return "parked";
  const days = day(Date.parse(at) - Date.parse(rec.since));
  let level = 0;
  REMIND_DAYS.forEach((d, i) => { if (days >= d) level = i + 1; });
  if (level > rec.level) {
    const w = level === 3 ? say.parked()
      : say.remind(rec.step, level as 1 | 2);
    await tell(e, client, `order/${order}/${rec.step}/level${level}`, at,
      level === 3 ? "parked" : "reminder", w);
    rec.level = level as 1 | 2 | 3;
    rec.parked = level === 3;
  }
  return rec.parked ? "parked" : "waiting-client";
}

/** A paid step is held until the spend rule lets it through. */
async function guarded(e: JobEnv, client: string, order: string,
  step: string, at: string): Promise<JobResult> {
  const p = e.ports.websiteOrders!;
  if (PAID_STEPS.includes(step)) {
    const m = await p.maySpend(client, order, step);
    if (!m.ok) {
      await tell(e, client, `order/${order}/payment/${step}`, at, "stage",
        say.needsYou("payment", dateAfter(at, 1 + daysFor([step]))));
      return { ok: false, code: "not-connected", message: m.reason };
    }
  }
  return p.run(client, order, step, at);
}

async function one(e: JobEnv, row: JobRow, client: string, order: string,
  at: string, zone: string, out: JobRan[]) {
  const p = e.ports.websiteOrders!;
  const rk = `${client}/${order}`;
  for (let n = 0; n < MAX_STEPS; n++) {
    const st = await p.state(client, order);
    let rec = await e.records.get<OrderRecord>("website-order", rk);
    if (st.done) {
      if (!rec?.done) await tell(e, client, `order/${order}/done`, at,
        "stage", say.finished());
      await e.records.put("website-order", rk, { step: "done", since: at,
        level: 0, parked: false, done: true });
      return;
    }
    if (rec === undefined || rec.step !== st.step) {
      await announce(e, client, order, st, at);
      rec = { step: st.step, since: at, level: 0, parked: false };
    }
    if (isClientStep(st.step)) {
      const s = await wait(e, client, order, rec, at);
      await e.records.put("website-order", rk, rec);
      out.push({ job: `website-order:${order}`, slot: st.step, state: s });
      return;
    }
    await e.records.put("website-order", rk, rec);
    const ran = await runSlot(e, row, client, `${order}:${st.step}`,
      `website-order:${order}`, at, zone, () =>
        guarded(e, client, order, st.step, at));
    if (ran) out.push(ran);
    if (ran?.state !== "done") return;
  }
}

/** Takes each website order of a client forward as far as it goes. */
export async function orderJobs(e: JobEnv, row: JobRow, client: string,
  at: string, zone: string): Promise<JobRan[]> {
  const p = e.ports.websiteOrders;
  if (!p) return [];
  const out: JobRan[] = [];
  for (const order of await p.orders(client)) {
    await one(e, row, client, order, at, zone, out);
  }
  return out;
}

/** LEDGER 4rp: one order, taken forward as far as it goes right now.
 * A verified payment calls this at once, so the concept run does not
 * wait for the next tick or for a person. */
export async function orderNow(e: JobEnv, row: JobRow, client: string,
  order: string, at: string, zone: string): Promise<JobRan[]> {
  const out: JobRan[] = [];
  if (e.ports.websiteOrders) {
    await one(e, row, client, order, at, zone, out);
  }
  return out;
}
