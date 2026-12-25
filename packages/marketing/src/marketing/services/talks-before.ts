// Consults from before the talk rule (no turns): which of them still owe
// a confirmation. The old "answered" was never confirmed by its asker, so
// it owes one like an open one. One that names a delivered or closed job
// is free. One with no job number is the client's: it holds every order
// not delivered, now or later, until asked anew and confirmed.
import {
  marketingTalkBefore, type MarketingTalk,
} from "@payroll/engine/marketing";
import { type MarketingNotify, type MarketingStoreOps } from "../ports";
import { marketingKeyedId } from "./common";

/** The id of the talk that asks an old question anew. */
export const marketingTalkAnewId = (client: string, old: string) =>
  marketingKeyedId("consult-anew", client, old);

/** The job a talk names: its own, its asker's task's, or the one its
 * colleague's task was booked under. */
async function named(ops: MarketingStoreOps, c: MarketingTalk) {
  if (c.jobNumber !== undefined) return c.jobNumber;
  const task = await ops.get(c.client, "task", c.askerTask);
  return (task.ok ? task.record.jobNumber : undefined) ?? c.jobRef;
}

/** Whether a job is delivered or closed. What cannot be read is not. */
async function shipped(ops: MarketingStoreOps, client: string,
  job: string) {
  const e = await ops.list(client, "job-history", (x) =>
    x.jobNumber === job
    && (x.kind === "delivered" || x.kind === "closed"));
  return e.ok && e.records.length > 0;
}

/** Of these talks, the old ones that still owe a confirmation and have
 * not been asked anew. */
export async function marketingTalkOldOwed(ops: MarketingStoreOps,
  all: MarketingTalk[]): Promise<MarketingTalk[]> {
  const ids = new Set(all.map((c) => c.id));
  const owed: MarketingTalk[] = [];
  for (const c of all) {
    if (!marketingTalkBefore(c)
      || ids.has(marketingTalkAnewId(c.client, c.id))) continue;
    const job = await named(ops, c);
    if (job === undefined || !await shipped(ops, c.client, job)) {
      owed.push(c);
    }
  }
  return owed;
}

/** The ids of the old talks, and of those asked anew from them, that do
 * not hold this job: an old one that owes nothing, and on a delivered or
 * closed job every one that names no job. */
export async function marketingTalkOldPast(ops: MarketingStoreOps,
  all: MarketingTalk[], job: string | undefined): Promise<Set<string>> {
  const owed = new Set((await marketingTalkOldOwed(ops, all))
    .map((c) => c.id));
  const over = job !== undefined && all.length > 0
    && await shipped(ops, all[0]!.client, job);
  const past = new Set<string>();
  for (const c of all) {
    const old = marketingTalkBefore(c);
    const again = c.matter !== undefined
      && c.id === marketingTalkAnewId(c.client, c.matter);
    if ((old && !owed.has(c.id)) || (over && (old || again)
      && await named(ops, c) === undefined)) past.add(c.id);
  }
  return past;
}

/** A lost asker's task is damaged data: the order stays held, and the
 * operator is told once, by the talk and every order it holds. */
export async function marketingTalkOldLost(ops: MarketingStoreOps,
  notify: MarketingNotify, c: MarketingTalk) {
  if ((await ops.get(c.client, "task", c.askerTask)).ok) return;
  const jobs = await ops.list(c.client, "job");
  const held: string[] = [];
  for (const { record: j } of jobs.ok ? jobs.records : []) {
    if (!await shipped(ops, c.client, j.number)) {
      held.push(j.order ?? j.number.toLowerCase());
    }
  }
  await notify.put(c.client, { to: { kind: "operator" },
    kind: "operator-advice", refersTo: [c.id, ...held],
    idempotencyKey: `talk-task-lost-${c.id}` });
}
