// A calendar or a paid plan is made for one order. One start for each
// running order of its service, and each order's steps are worked out
// from its own documents, so that two orders never share one calendar.
// Running is the order's own record: paid, not replaced, of this period,
// with a job that is not closed. A client with no job records is as ever.
import {
  marketingPlanTriggers, type MarketingStep,
} from "@payroll/engine/marketing";
import type { MarketingSignupService } from "@payroll/contract";
import type { MarketingStore } from "../ports";
import { marketingLastJobEvent } from "./job";
import { marketingClientRow } from "./consent-row";
import { marketingPaidOrders } from "./paid-order";
import {
  marketingHaveOf, type MarketingView,
} from "./orchestrator-facts";
import { marketingStepsOf, marketingTriggers } from "./orchestrator-steps";

const SOLD: readonly [string, MarketingSignupService][] = [
  ["content-calendar", "organic-social"],
  ["paid-media-plan", "paid-social"],
  // the ads budget is of the paid ads order it is for
  ["budget-allocation", "paid-social"]];

/** One paid order of a service: its place among them, and its job. */
type Order = { id: string; k: number; job: string | undefined;
  closed: boolean };

async function ordersOf(store: MarketingStore, client: string,
  period: string, service: MarketingSignupService,
  jobs: readonly { number: string; order?: string | undefined }[]):
  Promise<Order[] | null> {
  const paid = await marketingPaidOrders(store, client, { period, service });
  if (paid === null) return null;
  const out: Order[] = [];
  for (const [k, o] of paid.entries()) {
    const job = jobs.find((j) => j.order === o.id)?.number;
    const last = job === undefined ? undefined
      : await marketingLastJobEvent(store, client, job);
    if (last && !last.ok) return null;
    out.push({ id: o.id, k, job,
      closed: !!last?.ok && last.last?.kind === "closed" });
  }
  return out;
}

/** The view one order's steps are read from: the other orders' calendars
 * or plans, and what was made from them, are not in it. */
function viewOf(v: MarketingView, others: ReadonlySet<string>,
  artifact: string, job: string, unnamed: boolean): MarketingView {
  const docs = v.docs.filter((d) => {
    // another order's, of any period, is never this one's; one that names
    // no order is this one's only where one order alone is paid
    if (d.envelope.artifact === artifact) {
      return d.jobNumber ? d.jobNumber === job : unnamed;
    }
    return !d.jobNumber || !others.has(d.jobNumber) || (d.key === undefined
      && !SOLD.some(([a]) => a === d.envelope.artifact));
  });
  return { ...v, docs, have: docs.map(marketingHaveOf) };
}

/** The keys a release of `artifact` calls for. */
const keysOf = (v: MarketingView, artifact: string) => new Set(
  marketingPlanTriggers(v.docs.filter((d) => d.envelope.artifact
    === artifact).map((d) => ({ artifact: d.envelope.artifact,
    version: d.envelope.version, status: d.envelope.status,
    period: d.period ?? v.period, body: d.body,
    ...(d.key === undefined ? {} : { key: d.key }) })))
    .map((t) => t.key));

const ofRelease = (s: MarketingStep, artifact: string,
  keys: ReadonlySet<string>) => s.artifact === artifact
  || (s.key !== undefined && keys.has(s.key));

async function split(store: MarketingStore, v: MarketingView,
  artifact: string, orders: readonly Order[]): Promise<MarketingStep[]> {
  const out: MarketingStep[] = [];
  for (const o of orders) {
    if (o.job === undefined || o.closed) continue;
    const view = viewOf(v, new Set(orders.flatMap((x) =>
      x.job && x.job !== o.job ? [x.job] : [])), artifact, o.job,
    orders.length === 1);
    const own = marketingStepsOf(view, await marketingTriggers(store, view));
    if (!own.ok) continue;
    const keys = keysOf(view, artifact);
    out.push(...own.steps.filter((s) => ofRelease(s, artifact, keys))
      // versions apart for each order, so each has its own task and its
      // approval names one; the first order keeps the numbers it had
      .map((s) => s.artifact !== artifact ? s : { ...s, order: o.job!,
        ...(s.kind === "start" ? { version: o.k * 100 + 1 } : {}) }));
  }
  return out;
}

/** `steps` with the calendar's and the paid plan's taken order by order. */
export async function marketingServiceSteps(store: MarketingStore,
  v: MarketingView, steps: MarketingStep[], at: string | undefined):
  Promise<MarketingStep[]> {
  const jobs = await store.list(v.client, "job");
  if (!jobs.ok || jobs.records.length === 0) return steps;
  const all = await marketingPaidOrders(store, v.client,
    { period: v.period });
  // nothing paid: the paid gate holds the plan work and says so
  if (!all?.length) return steps;
  let out = steps;
  for (const [artifact, service] of SOLD) {
    const orders = await ordersOf(store, v.client, v.period, service,
      jobs.records.map((r) => r.record));
    const keys = keysOf(v, artifact);
    const mine = (s: MarketingStep) => ofRelease(s, artifact, keys);
    // no paid ads order: the budget is set up as any other set-up work
    if (artifact === "budget-allocation" && orders?.length === 0) continue;
    // unread, or none of this service: nothing of it is started
    if (orders === null || orders.length === 0) {
      out = out.filter((s) => s.artifact !== artifact || s.kind !== "start");
      continue;
    }
    for (const o of orders) {
      if (o.job === undefined && at !== undefined) {
        await marketingClientRow(store, v.client,
          `order start ${artifact} ${o.id}`, `The ${artifact} of a paid `
          + "order waits: no job of this client names that order.", at);
      }
    }
    if (orders.length > 1 && at !== undefined && v.docs.some((d) =>
      d.envelope.artifact === artifact && !d.jobNumber
      && d.period === v.period)) {
      await marketingClientRow(store, v.client,
        `order unnamed ${artifact} ${v.period}`, `A ${artifact} on file `
        + "names no order and two are paid: it waits.", at);
    }
    // one order, and it runs: the steps are already its own
    const one = orders.length === 1 ? orders[0]! : undefined;
    if (one?.job !== undefined && !one.closed && !v.docs.some((d) =>
      d.envelope.artifact === artifact && !!d.jobNumber
      && d.jobNumber !== one.job)) {
      out = out.map((s) => s.artifact === artifact
        ? { ...s, order: one.job! } : s);
      continue;
    }
    out = [...out.filter((s) => !mine(s)),
      ...await split(store, v, artifact, orders)];
  }
  return out;
}
