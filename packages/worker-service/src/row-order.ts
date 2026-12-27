// Which alarm rows are one order's own: the row names the order or one of
// its jobs, carries such a job's number, or is of a talk asked from such a
// job. A row of no order is nobody's: an answer on it wakes no order.
import { createHash } from "node:crypto";
import { ADS_PLATFORMS, type MarketingAlarm } from "@payroll/contract";
import { jobNorm, orderJobNames } from "./job-names";
import type { JobEnv } from "./jobs";

/** The subject of an order's ads budget row, on a platform or closed. */
export const budgetSubject = (order: string, x: string) => "ads budget "
  + createHash("sha256").update(`${order}/${x}`).digest("hex")
    .slice(0, 16);

/** The job number of the task a talk was asked from. */
async function talkJob(e: JobEnv, client: string, talk: string) {
  const t = await e.host.ports.store.get(client, "consult", talk);
  if (!t.ok || !t.record.askerTask) return undefined;
  const task = await e.host.ports.store.get(client, "task",
    t.record.askerTask);
  return task.ok ? task.record.jobNumber : undefined;
}

/** Tells, for each row, whether it is `order`'s. */
export async function rowsOfOrder(e: JobEnv, client: string,
  order: string) {
  const jobs = await e.host.ports.store.list(client, "job",
    (j) => j.order === order);
  if (!jobs.ok) throw new Error(jobs.message);
  const numbers = new Set(jobs.records.map((j) => j.record.number));
  const names = new Set([jobNorm(order), ...orderJobNames(order),
    ...[...numbers].map(jobNorm)]);
  const budgets = new Set([...ADS_PLATFORMS, "closed"]
    .map((x) => budgetSubject(order, x)));
  return async (a: MarketingAlarm) => budgets.has(a.subject)
    || a.subject.split(/[ /]+/).some((w) => names.has(jobNorm(w)))
    || (a.jobNumber !== undefined && numbers.has(a.jobNumber))
    || (a.ofTalk !== undefined
      && numbers.has(await talkJob(e, client, a.ofTalk) ?? ""));
}
