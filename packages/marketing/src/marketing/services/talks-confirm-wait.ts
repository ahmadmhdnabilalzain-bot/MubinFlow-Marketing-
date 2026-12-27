// A work task whose run ended while a talk on it is not confirmed does
// not end. It waits, with no run; the seat that owes the word gives it on
// a talk task (the take-up); once both sides have confirmed, it ends.
import type { MarketingTask } from "@payroll/contract";
import { marketingTalkBefore } from "@payroll/engine/marketing";
import type { MarketingStore, MarketingStoreOps } from "../ports";
import type { MarketingOrchestratorPorts } from "./orchestrator";
import { marketingSetTask } from "./orchestrator-tasks";
import { marketingTalkHeldSubject } from "./talks-held";
import {
  MARKETING_TALK_UNCLOSED, marketingTalkTask, marketingTalkTurns,
  marketingTellUnclosed,
} from "./talks-unclosed";
import { marketingKeptAll } from "./talks-read";

export const MARKETING_TALK_WAIT = "a talk on it is not confirmed yet";

/** The talks of a work task not yet confirmed by both sides: those it
 * holds now, and those its runs ended owing, wherever they moved. */
async function unsettled(ops: MarketingStoreOps, task: MarketingTask) {
  if (marketingTalkTask(task)) return [];
  const runs = await ops.list(task.client, "agent-run", (r) =>
    r.task === task.id
    && r.errorData?.startsWith(MARKETING_TALK_UNCLOSED) === true);
  const l = await ops.list(task.client, "consult", (c) =>
    c.state !== "confirmed" && !marketingTalkBefore(c));
  if (!l.ok || !runs.ok) {
    throw new Error("the talks between agents could not be read");
  }
  const left = runs.records.map((x) => x.record.errorData).join(" ");
  return l.records.map((x) => x.record).filter((c) =>
    (c.askerTask === task.id && c.asker === task.agent)
    || (c.consultTask === task.id && c.to === task.agent)
    || left.includes(`[${marketingTalkHeldSubject(c)}]`));
}

/** Ends the waiting tasks whose talks are all confirmed. */
export async function marketingConfirmedTasksEnd(ops: MarketingStore,
  client: string): Promise<void> {
  const l = await marketingKeptAll(ops, client, "task", (t) =>
    t.state === "blocked" && t.blockedNote === MARKETING_TALK_WAIT);
  // unread: counted, and ended by a later pass
  if (l.is === "unread") return;
  for (const { record: t } of l.records) {
    if ((await unsettled(ops, t)).length === 0) {
      await marketingSetTask(ops, client, t.id, "done");
    }
  }
}

/** The talk is still this seat's to move: queued again, or, its turns
 * used up, waiting on the talk's own clock, and told. */
export async function marketingAskAgain(p: MarketingOrchestratorPorts,
  task: MarketingTask) {
  const owed = await marketingTalkTurns(p.store, task);
  // unread talks decide nothing: queued, and no run starts over them
  if (!owed?.spent) {
    await marketingSetTask(p.store, task.client, task.id, "queued");
    return;
  }
  const now = await p.clock.now();
  await marketingSetTask(p.store, task.client, task.id, "blocked", {
    reason: "consult", at: now.ok ? now.instant
      : "1970-01-01T00:00:00.000Z",
    note: `waiting for consult ${owed.talks[0]!.id}; asked ${owed.times} `
      + "times" });
  await marketingTellUnclosed(p, task.client, task.id);
}

/** The task ends as its run did, unless a talk on it is not confirmed:
 * then it waits, and once its seat's turns are used up it is held. */
export async function marketingCloseRun(p: MarketingOrchestratorPorts,
  task: MarketingTask,
  state: "done" | "failed", owes: boolean) {
  const open = state === "done"
    ? await unsettled(p.store, task) : [];
  if (open.length === 0) {
    await marketingSetTask(p.store, task.client, task.id, state);
  } else if (owes && (await marketingTalkTurns(p.store, task))?.spent) {
    await marketingAskAgain(p, task);
  } else {
    const now = await p.clock.now();
    await marketingSetTask(p.store, task.client, task.id, "blocked", {
      reason: "consult", note: MARKETING_TALK_WAIT,
      at: now.ok ? now.instant : task.createdAt });
  }
}
