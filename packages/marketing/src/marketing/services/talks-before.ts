// Consults from before the talk rule (no turns): which of them still owe
// a confirmation. The old "answered" was never confirmed by its asker, so
// it owes one like an open one. On a delivered order both stay records.
import {
  marketingTalkBefore, type MarketingTalk,
} from "@payroll/engine/marketing";
import { type MarketingStoreOps } from "../ports";
import { marketingKeyedId } from "./common";

/** The id of the talk that asks an old question anew. */
export const marketingTalkAnewId = (client: string, old: string) =>
  marketingKeyedId("consult-anew", client, old);

/** The job or order a hold is asked about; neither: every job. */
type About = { job?: string | undefined; order?: string | null | undefined };

/** Whether the job an old question belongs to is delivered or closed:
 * its asker's job, else every job asked about. Another order's delivery
 * frees nothing. What cannot be read is not delivered. */
async function delivered(ops: MarketingStoreOps, c: MarketingTalk,
  about: About) {
  const task = await ops.get(c.client, "task", c.askerTask);
  if (!task.ok) return false;
  const own = task.record.jobNumber ?? about.job;
  const jobs = await ops.list(c.client, "job", (j) => own !== undefined
    ? j.number === own
    : about.order === undefined || j.order === about.order);
  if (!jobs.ok || jobs.records.length === 0) return false;
  for (const { record: j } of jobs.records) {
    const e = await ops.list(c.client, "job-history", (x) =>
      x.jobNumber === j.number
      && (x.kind === "delivered" || x.kind === "closed"));
    if (!e.ok || e.records.length === 0) return false;
  }
  return true;
}

/** Of these talks, the old ones that still owe a confirmation and have
 * not been asked anew. */
export async function marketingTalkOldOwed(ops: MarketingStoreOps,
  all: MarketingTalk[], about: About = {}): Promise<MarketingTalk[]> {
  const ids = new Set(all.map((c) => c.id));
  const owed: MarketingTalk[] = [];
  for (const c of all) {
    if (marketingTalkBefore(c)
      && !ids.has(marketingTalkAnewId(c.client, c.id))
      && !await delivered(ops, c, about)) owed.push(c);
  }
  return owed;
}
