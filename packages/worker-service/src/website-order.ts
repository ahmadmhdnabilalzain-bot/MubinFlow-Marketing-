// The website order as a job of the clock. Each tick it reads where an
// order stands and runs the automatic steps through the flow's own
// functions (the port), one after another, until the order needs the
// client. A step the client takes is never "waiting on an operator":
// the client is told what is needed once; the daily reminders and the
// 30-day close after payment are the scheduler's (LEDGER 4rg), which
// stops a closed order's flow by marking its record `closed`. Every
// change of stage queues one plain message. Paid steps ask the spend
// rule first; a refusal holds the step and asks the client to pay.
import { queueClientMessage } from "./client-messages";
import { runSlot, type JobEnv, type JobRan } from "./jobs";
import type { JobRow } from "./jobs-table";
import {
  isClientStep, isHeldStep, PAID_STEPS, stretch,
} from "./order-steps";
import { noteStepTime, timeLeft } from "./order-timing";
import type { WebsiteOrderPorts } from "./types";
import * as say from "./order-texts";
import type { JobResult, OrderState } from "./types";

export type OrderRecord = {
  step: string; since: string; done?: boolean;
  /** When the step really began (the run's own clock), for the build
   * bar's time left; `since` is the scheduler's tick time. */
  began?: string;
  /** The automatic steps still to come, as the flow counted them
   * (a static site has no motion step), for the build bar. */
  ahead?: string[];
  /** The instant a pick lock ends, while the order waits on it. */
  until?: string;
  /** Closed by the scheduler after 30 silent days: no step runs. */
  closed?: boolean;
};

const MAX_STEPS = 12;

/** What differs between one kind of order and another: where its
 * record is kept, its door, and which steps are the client's or paid. */
export type OrderKind = { record: string; ports: WebsiteOrderPorts;
  isClient: (step: string) => boolean; paid: readonly string[];
  /** The words the client reads; absent: the website's own. */
  words?: Pick<typeof say, "working" | "needsYou" | "finished">;
  /** Milliseconds now, for timing a step; absent: the real clock. */
  now?: () => number };

const tell = (e: JobEnv, client: string, key: string, at: string,
  kind: string, w: say.Words, link?: string) =>
  queueClientMessage(e, { client, key, kind, at, ...w,
    ...(link ? { link } : {}) });

/** Where the client does what a step asks (the app's own pages): the
 * concepts page for the pick, the job's page for the rest. None when
 * the client has no website job to name, or the store cannot list. */
async function linkOf(e: JobEnv, client: string, step: string):
Promise<string | undefined> {
  try {
    const l = await e.host.ports.store.list(client, "job");
    const job = l.ok ? l.records.map((r) => r.record).filter((j) =>
      j.kind === "website").at(-1)?.number : undefined;
    if (!job) return undefined;
    return step === "pick" ? `/client/job/${job}/concepts`
      : `/client/job/${job}`;
  } catch { return undefined; }
}

/** The message for the order arriving at a step. */
async function announce(e: JobEnv, k: OrderKind, client: string,
  order: string, st: OrderState, at: string) {
  const key = `order/${order}/${st.step}`;
  if (st.until !== undefined) {
    await tell(e, client, key, at, "stage", say.locking(st.until));
    return;
  }
  if (k.isClient(st.step)) {
    const time = await timeLeft(e, stretch(st.ahead ?? []));
    await tell(e, client, key, at, "stage",
      (k.words ?? say).needsYou(st.step, time),
      await linkOf(e, client, st.step));
    return;
  }
  const time = await timeLeft(e, stretch([st.step, ...(st.ahead ?? [])]));
  await tell(e, client, key, at, "stage",
    (k.words ?? say).working(st.step, time));
}

/** A paid step is held until the spend rule lets it through. */
async function guarded(e: JobEnv, k: OrderKind, client: string,
  order: string, step: string, at: string): Promise<JobResult> {
  const p = k.ports;
  if (k.paid.includes(step)) {
    const m = await p.maySpend(client, order, step);
    // a pre-make refusal (4tr, the pause) is ours to lift, never a
    // payment the client owes: the client is told nothing
    if (!m.ok && m.reason.startsWith("premake:")) {
      return { ok: false, code: "not-connected", message: m.reason };
    }
    if (!m.ok) {
      await tell(e, client, `order/${order}/payment/${step}`, at, "stage",
        (k.words ?? say).needsYou("payment", await timeLeft(e, [step])));
      return { ok: false, code: "not-connected", message: m.reason };
    }
  }
  return p.run(client, order, step, at);
}

async function one(e: JobEnv, row: JobRow, k: OrderKind, client: string,
  order: string, at: string, zone: string, out: JobRan[]) {
  const p = k.ports;
  const rk = `${client}/${order}`;
  for (let n = 0; n < MAX_STEPS; n++) {
    const st = await p.state(client, order);
    let rec = await e.records.get<OrderRecord>(k.record, rk);
    if (rec?.closed) return;
    if (st.done) {
      if (!rec?.done) await tell(e, client, `order/${order}/done`, at,
        "stage", (k.words ?? say).finished());
      await e.records.put(k.record, rk, { step: "done", since: at,
        done: true });
      return;
    }
    if (isHeldStep(st.step)) {
      await e.records.put("website-order", rk, { step: st.step,
        since: rec?.step === st.step ? rec.since : at });
      out.push({ job: `website-order:${order}`, slot: st.step,
        state: "held" });
      return;
    }
    if (rec === undefined || rec.step !== st.step) {
      await announce(e, k, client, order, st, at);
      rec = { step: st.step, since: at,
        began: new Date((k.now ?? Date.now)()).toISOString(),
        ahead: [...(st.ahead ?? [])],
        ...(st.until === undefined ? {} : { until: st.until }) };
    }
    if (st.until !== undefined) {
      await e.records.put(k.record, rk, rec);
      out.push({ job: `website-order:${order}`, slot: st.step,
        state: "waiting-time" });
      return;
    }
    if (k.isClient(st.step)) {
      await e.records.put(k.record, rk, rec);
      out.push({ job: `${k.record}:${order}`, slot: st.step,
        state: "waiting-client" });
      return;
    }
    await e.records.put(k.record, rk, rec);
    const t0 = (k.now ?? Date.now)();
    const ran = await runSlot(e, row, client, `${order}:${st.step}`,
      `${k.record}:${order}`, at, zone, () =>
        guarded(e, k, client, order, st.step, at));
    if (ran) out.push(ran);
    if (ran?.state !== "done") return;
    await noteStepTime(e, client, order, st.step,
      ((k.now ?? Date.now)() - t0) / 60_000, at);
  }
}

const websiteKind = (e: JobEnv): OrderKind | null => e.ports.websiteOrders
  ? { record: "website-order", ports: e.ports.websiteOrders,
    isClient: isClientStep, paid: PAID_STEPS } : null;

/** Takes each order of a kind forward as far as it goes. */
export async function ordersOf(e: JobEnv, row: JobRow, k: OrderKind | null,
  client: string, at: string, zone: string): Promise<JobRan[]> {
  if (!k) return [];
  const out: JobRan[] = [];
  for (const order of await k.ports.orders(client)) {
    await one(e, row, k, client, order, at, zone, out);
  }
  return out;
}

/** Takes each website order of a client forward as far as it goes. */
export const orderJobs = (e: JobEnv, row: JobRow, client: string,
  at: string, zone: string): Promise<JobRan[]> =>
  ordersOf(e, row, websiteKind(e), client, at, zone);

/** LEDGER 4rp: one order, taken forward as far as it goes right now.
 * A verified payment calls this at once, so the concept run does not
 * wait for the next tick or for a person. */
export async function orderNow(e: JobEnv, row: JobRow, client: string,
  order: string, at: string, zone: string): Promise<JobRan[]> {
  const out: JobRan[] = [];
  const k = websiteKind(e);
  if (k) await one(e, row, k, client, order, at, zone, out);
  return out;
}
