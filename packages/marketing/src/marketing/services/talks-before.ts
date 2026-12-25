// Consults from before the talk rule (no turns): which of them still owe
// a confirmation. The old "answered" was never confirmed by its asker, so
// it owes one like an open one. One that names a delivered or closed job
// is free. One with no job number is the client's: it holds every order
// not delivered, now or later, until asked anew and confirmed.
import {
  marketingTalkBefore, type MarketingTalk,
} from "@payroll/engine/marketing";
import { type MarketingStoreOps } from "../ports";
import { marketingKeyedId } from "./common";
import { marketingQuoted } from "./orchestrator-todo";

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

/** The orders not delivered or closed; none at all when every one is. */
async function open(ops: MarketingStoreOps, client: string) {
  const jobs = await ops.list(client, "job");
  const held: string[] = [];
  for (const { record: j } of jobs.ok ? jobs.records : []) {
    if (!await shipped(ops, client, j.number)) {
      held.push(j.order ?? j.number);
    }
  }
  if (held.length > 0) return held.join(", ");
  return jobs.ok && jobs.records.length > 0 ? null : "no job yet";
}

/** The old talks that hold an order by damage (the asker's task lost, a
 * seat gone from the roster), each with what to say of it. */
export async function marketingTalkOldStuck(ops: MarketingStoreOps,
  all: MarketingTalk[]) {
  const out: { talk: MarketingTalk; says: string }[] = [];
  for (const c of all.filter(marketingTalkBefore)) {
    const anew = all.find((t) =>
      t.id === marketingTalkAnewId(c.client, c.id));
    const lost = !(await ops.get(c.client, "task", c.askerTask)).ok;
    if (anew?.state === "confirmed" || !(lost || c.was)) continue;
    const job = await named(ops, c);
    if (job !== undefined && await shipped(ops, c.client, job)) continue;
    const held = await open(ops, c.client);
    if (held === null) continue;
    const why = c.was
      ? `it names ${Object.values(c.was).join(" and ")}, not on the roster`
      : `the task of ${c.asker}, which asked it, is lost`;
    // the whole matter goes up: what was asked and answered, as data
    const said = ` ${c.asker} asked ${c.to}: ${marketingQuoted(c.question)}.`
      + (c.answer === undefined ? " No answer was given."
        : ` The answer: ${marketingQuoted(c.answer)}.`);
    out.push({ talk: c, says: `Talk ${c.id} holds delivery: ${why}. `
      + `Orders: ${held}.${said}` });
  }
  return out;
}
