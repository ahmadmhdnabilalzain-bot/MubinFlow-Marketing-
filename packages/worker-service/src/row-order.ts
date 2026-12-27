// Which alarm rows are one order's own, by what the row carries: its order
// (or a name of one of its jobs), such a job's number, or the talk asked
// from such a job. A row that carries none is nobody's: an answer on it
// wakes no order. The subject is never read.
import type { MarketingAlarm } from "@payroll/contract";
import { jobNorm, orderJobNames } from "./job-names";
import type { JobEnv } from "./jobs";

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
  return async (a: MarketingAlarm) =>
    (a.order !== undefined && names.has(jobNorm(a.order)))
    || (a.jobNumber !== undefined && numbers.has(a.jobNumber))
    || (a.ofTalk !== undefined
      && numbers.has(await talkJob(e, client, a.ofTalk) ?? ""));
}
