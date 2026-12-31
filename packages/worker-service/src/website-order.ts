// The website order as a job of the clock. Each tick it reads where an
// order stands and runs the automatic steps through the flow's own
// functions (the port), one after another, until the order needs the
// client. A step the client takes is never "waiting on an operator":
// the client is told what is needed once; the daily reminders and the
// 30-day close after payment are the scheduler's (LEDGER 4rg), which
// stops a closed order's flow by marking its record `closed`. Every
// change of stage queues one plain message. Paid steps ask the spend
// rule first; a refusal holds the step and asks the client to pay.
import { clearMatter } from "./team-matter";
import { delayed, delayMatter, delayPromise } from "./delay-lines";
import { loadTable, minutesFor } from "./step-times";
import { readLeftOver } from "./social-order-comments";
import { recordStops } from "./stops";
import { jobFailed, runSlot, type JobEnv, type JobRan } from "./jobs";
import type { JobRow } from "./jobs-table";
import { waitedFor } from "./order-waiting";
import {
  isClientStep, isHeldStep, PAID_STEPS, stretch,
} from "./order-steps";
import { noteStepTime, timeLeft } from "./order-timing";
import { heldStep, tellDocuments } from "./order-holding";
import * as say from "./order-texts";
import { deliveryHold } from "./talk-hold";
import type { OrderState } from "./types";
import {
  guarded, keep, tell, type OrderKind, type OrderRecord,
} from "./order-kind";
import { holdReleased, holdRun, stepDone }
  from "./order-held";
import { AFTER_TALK, unstuck, waitLasts } from "./order-stuck";
export type { OrderKind, OrderRecord } from "./order-kind";

/** An endless-loop guard, well above the real count of steps. */
const MAX_STEPS = 100;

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

/** The message for the order arriving at a step that is the client's.
 * A step of ours is told as started only when it really starts. */
async function announce(e: JobEnv, k: OrderKind, client: string,
  order: string, st: OrderState, at: string) {
  const key = `order/${order}/${st.step}`;
  if (k.isClient(st.step)) {
    const time = await timeLeft(e, stretch(st.ahead ?? []));
    await tell(e, client, key, at, "stage",
      (k.words ?? say).needsYou(st.step, time),
      await linkOf(e, client, st.step));
    return;
  }
}

/** Said as the step's run begins, once: never while it only waits. */
const begin = (e: JobEnv, k: OrderKind, client: string, order: string,
  st: OrderState, at: string) => async () => {
  const steps = stretch([st.step, ...(st.ahead ?? [])]);
  const time = await timeLeft(e, steps);
  const minutes = minutesFor(steps, await loadTable(e.records));
  await delayPromise(e, client,
    delayMatter(`${k.record}:${order}`, `${order}:${st.step}`),
    new Date(Date.parse(at) + minutes * 60_000).toISOString(),
    () => tell(e, client, `order/${order}/${st.step}`, at, "stage",
      (k.words ?? say).working(st.step, time)));
};

/** Why a step did not start for a reason on our side. */
const OUR_SIDE = /^(missing-tool|premake)/;

/** The fixed lines the order still owes; the same key is one message. */
async function tellOwed(e: JobEnv, client: string, order: string,
  st: OrderState, at: string) {
  for (const o of st.owed ?? []) {
    await tell(e, client, `order/${order}/${o.key}`, at, "stage",
      say[o.line]);
  }
}

async function one(e: JobEnv, row: JobRow, k: OrderKind, client: string,
  order: string, at: string, zone: string, out: JobRan[]) {
  const p = k.ports;
  const rk = `${client}/${order}`;
  for (let n = 0; n < MAX_STEPS; n++) {
    const st = await p.state(client, order);
    await tellOwed(e, client, order, st, at);
    let rec = await e.records.get<OrderRecord>(k.record, rk);
    // the order has been taken forward: a stopped start of it is over
    const startOver = () => k.record === "website-order"
      ? clearMatter(e, `${client}/stopped/website-order-start-${order}`)
      : Promise.resolve();
    if (rec?.closed || st.done || k.isClient(st.step)) await startOver();
    if (rec?.closed) return unstuck(e, client, order, at);
    // another step than the one told: that wait is over
    if (rec !== undefined && rec.step !== st.step) {
      await unstuck(e, client, order, at);
    }
    // handing the files over, or calling the order finished, is delivery
    if (st.done ? !rec?.done : st.step.split(":").at(-1) === "delivery") {
      const why = await deliveryHold(e, client, order);
      if (why !== null) {
        await waitLasts(e, { client, order, st, why, at, way: AFTER_TALK });
        out.push({ job: `${k.record}:${order}`, slot: st.step,
          state: "held", why });
        return;
      }
    }
    if (st.done) {
      if (!rec?.done) await tell(e, client, `order/${order}/done`, at,
        "stage", (k.words ?? say).finished());
      await e.records.put(k.record, rk, { step: "done", since: at,
        done: true });
      return;
    }
    if (rec?.held !== undefined && rec.step === st.step
      && !await holdReleased(e, k, client, order, rk, rec, at)) {
      out.push({ job: `${k.record}:${order}`, slot: st.step,
        state: "held" });
      return;
    }
    if (isHeldStep(st.step)) {
      if (await heldStep({ e, row, k, client, order, st, at, zone, out,
        rec })) continue;
      return;
    }
    if (rec === undefined || rec.step !== st.step) {
      await announce(e, k, client, order, st, at);
      rec = { step: st.step, since: at,
        began: new Date((k.now ?? Date.now)()).toISOString(),
        ahead: [...(st.ahead ?? [])] };
    }
    if (st.until !== undefined) {
      rec = { ...rec, until: st.until };
      await keep(e, k, rk, rec, waitedFor(st));
      out.push({ job: `website-order:${order}`, slot: st.step,
        state: "waiting-time" });
      return;
    }
    if (k.isClient(st.step)) {
      await keep(e, k, rk, rec, waitedFor(st));
      out.push({ job: `${k.record}:${order}`, slot: st.step,
        state: "waiting-client" });
      return;
    }
    if (st.documents !== undefined) await tellDocuments(e, client, order,
      st.documents, at);
    await e.records.put(k.record, rk, rec);
    const t0 = (k.now ?? Date.now)();
    let why: string | undefined;
    // a newer build record is a new slot, as a picture's round is
    const slot = st.round ? `${order}:${st.step}:${st.round}`
      : `${order}:${st.step}`;
    const ran = await runSlot(e, row, client, slot,
      `${k.record}:${order}`, at, zone, async () => {
        // it works only now: between two tries it still waits (4ua, 4oj)
        delete rec.waiting;
        await e.records.put(k.record, rk, rec);
        const r = await guarded(e, k, client, order, st.step, at,
          begin(e, k, client, order, st, at));
        if (r.ok) {
          await stepDone(e, client, order, rec, at, st.step);
          await e.records.put(k.record, rk, rec);
        }
        if (!r.ok) why = r.message;
        if (!r.ok && r.code === "held") {
          await holdRun(e, client, order, rec, r, at, st.step);
          await e.records.put(k.record, rk, rec);
          await tellOwed(e, client, order, await p.state(client, order), at);
        }
        if (!r.ok && OUR_SIDE.test(r.message)) {
          await delayed(e, client, {
            matter: delayMatter(`website-order:${order}`,
              `${order}:${st.step}`), at, promises: true, waits: true,
            first: say.waitingOnUs,
            key: `order/${order}/waiting/${st.step}` });
        }
        return r;
      }, !k.paid.includes(st.step));
    if (ran) out.push(ran);
    if (ran?.state !== "done") {
      const now = await p.state(client, order);
      if (now.documents !== undefined) {
        await tellDocuments(e, client, order, now.documents, at);
      }
      if (why !== undefined && ran?.state === "not-connected") {
        await waitLasts(e, { client, order, st: now, why, at });
      }
      if (why !== undefined || now.documents !== undefined) {
        await keep(e, k, rk, rec, waitedFor(now, why));
      }
      return;
    }
    await startOver();
    await noteStepTime(e, client, order, st.step,
      ((k.now ?? Date.now)() - t0) / 60_000, at);
    // done, yet the order stands where it was: never run again on its
    // own, so it is raised rather than left to stand in silence
    if (stoodStill(st, await p.state(client, order))) {
      out.push({ job: `${k.record}:${order}`, slot: st.step, state:
        "gave-up", why: `${st.step} reported done and the order did not `
        + "move on" });
      return;
    }
  }
}

const stoodStill = (was: OrderState, now: OrderState) => !now.done
  && now.step === was.step && now.round === was.round
  && now.until === undefined && now.documents === undefined;

const websiteKind = (e: JobEnv): OrderKind | null => e.ports.websiteOrders
  ? { record: "website-order", ports: e.ports.websiteOrders,
    isClient: isClientStep, paid: PAID_STEPS } : null;

/** Takes each order of a kind forward as far as it goes. */
export async function ordersOf(e: JobEnv, row: JobRow, k: OrderKind | null,
  client: string, at: string, zone: string): Promise<JobRan[]> {
  if (!k) return [];
  const out: JobRan[] = [];
  for (const order of await k.ports.orders(client)) {
    await one(e, row, k, client, order, at, zone, out).catch((x) =>
      out.push(jobFailed(`website-order:${order}`, client, at, x)));
  }
  return out;
}

/** Takes each website order of a client forward as far as it goes. */
export async function orderJobs(e: JobEnv, row: JobRow, client: string,
  at: string, zone: string): Promise<JobRan[]> {
  if (e.ports.websiteOrders) await readComments(e, client, at);
  return ordersOf(e, row, websiteKind(e), client, at, zone);
}

/** The client's unread comments, a change to their website among them
 * (4zh). A reading that cannot run never holds up the order. */
async function readComments(e: JobEnv, client: string, at: string) {
  const comments = e.ports.socialOrders?.comments ?? e.ports.comments;
  await readLeftOver(e, { ...(comments ? { comments } : {}) }, client, at)
    .catch((x: unknown) => console.error(`comments of ${client}: ${x}`));
}

/** LEDGER 4rp: one order, taken forward as far as it goes right now.
 * A verified payment calls this at once, so the concept run does not
 * wait for the next tick or for a person. */
export async function orderNow(e: JobEnv, row: JobRow, client: string,
  order: string, at: string, zone: string): Promise<JobRan[]> {
  const out: JobRan[] = [];
  const k = websiteKind(e);
  if (k) await one(e, row, k, client, order, at, zone, out);
  await recordStops(e, client, out, at);
  return out;
}
