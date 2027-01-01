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
import { marketingClientRow } from "./consent-row";
import {
  MARKETING_ORDER_STARTS, marketingClientOrders, marketingRunning,
  marketingServiceOrders,
} from "./client-orders";
import {
  marketingHaveOf, type MarketingView,
} from "./orchestrator-facts";
import { marketingStepsOf, marketingTriggers } from "./orchestrator-steps";
import { marketingTaskId } from "./orchestrator-todo";
import { marketingHeldOver } from "./talks-held";

/** One paid order of a service, and its job. */
type Order = { id: string; job: string | undefined; closed: boolean };
type Tasks = readonly { id: string; artifact: string; version: number;
  period?: string | undefined; jobNumber?: string | undefined }[];

/** `s` for the order `job`. A start is that order's own: its task id
 * carries the job and its version comes from the job's number, never
 * from a place in a list. A start already filed without the job, for this
 * order, keeps its id. */
function asOrders(v: MarketingView, tasks: Tasks, s: MarketingStep,
  job: string, only: boolean): MarketingStep {
  if (s.kind !== "start") return { ...s, order: job };
  // one filed with no job counts where this order alone can be its
  const old = tasks.find((t) => (t.jobNumber === job
    || (only && t.jobNumber === undefined))
    && t.artifact === s.artifact
    && t.period === (s.period ?? v.period)
    && t.id === marketingTaskId(v.client, { ...s, version: t.version }));
  if (old) return { ...s, order: job, version: old.version };
  const base = (Number(job.slice(job.lastIndexOf("J") + 1)) - 1) * 100;
  return { ...s, order: job, job, version: s.version > base
    && s.version <= base + 100 ? s.version : base + 1 };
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
      && !MARKETING_ORDER_STARTS.some(([a]) => a === d.envelope.artifact));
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
  artifact: string, orders: readonly Order[], tasks: Tasks,
  only: boolean):
  Promise<MarketingStep[]> {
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
      .map((s) => s.artifact !== artifact ? s
        : asOrders(v, tasks, s, o.job!, only)));
  }
  return out;
}

/** `steps` with the calendar's and the paid plan's taken order by order. */
export async function marketingServiceSteps(store: MarketingStore,
  v: MarketingView, steps: MarketingStep[], at: string | undefined):
  Promise<MarketingStep[]> {
  const jobs = await store.list(v.client, "job");
  if (!jobs.ok || jobs.records.length === 0) return steps;
  const all = await marketingServiceOrders(store, v.client,
    { period: v.period });
  // nothing paid: the paid gate holds the plan work and says so
  if (!all?.length) return steps;
  const filed = await store.list(v.client, "task");
  if (!filed.ok) return steps.filter((s) => s.kind !== "start");
  const tasks = filed.records.map((r) => r.record);
  let out = steps;
  for (const [artifact, service] of MARKETING_ORDER_STARTS) {
    const orders = await marketingServiceOrders(store, v.client,
      { period: v.period, service });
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
      // the job is there: what waited for it is over
      if (o.job !== undefined && at !== undefined) {
        await marketingHeldOver(store, v.client,
          `order start ${artifact} ${o.id}`, "the job is there", at);
      }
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
    const only = marketingRunning(await marketingClientOrders(store,
      v.client), v.period, service).length === 1;
    // one order, and it runs: the steps are already its own
    const one = orders.length === 1 ? orders[0]! : undefined;
    if (one?.job !== undefined && !one.closed && !v.docs.some((d) =>
      d.envelope.artifact === artifact && !!d.jobNumber
      && d.jobNumber !== one.job)) {
      out = out.map((s) => s.artifact === artifact
        ? asOrders(v, tasks, s, one.job!, only) : s);
      continue;
    }
    out = [...out.filter((s) => !mine(s)),
      ...await split(store, v, artifact, orders, tasks, only)];
  }
  return out;
}
