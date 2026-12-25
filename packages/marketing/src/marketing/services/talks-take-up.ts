// A talk whose turn sits in a task that has ended is given a new task:
// an ended, cancelled or finished task never ends or strands a talk.
import { type MarketingTask } from "@payroll/contract";
import {
  marketingTalkWaits, type MarketingTalk,
} from "@payroll/engine/marketing";
import { marketingRefuse, type MarketingStoreOps } from "../ports";
import { marketingHandOverLeft } from "./talks-a";
import { marketingTalkFollow, type MarketingTalkAfter } from "./talks";

type Tx = Parameters<typeof marketingTalkFollow>[0];

/** The task where `who` makes its move of the talk. */
const taskOf = (t: MarketingTalk, who: string) =>
  who === t.asker ? t.askerTask : t.consultTask;

/** Follows one talk again; true when a move has a new task. */
async function again(ops: MarketingStoreOps, client: string, id: string,
  at: MarketingTalkAfter) {
  const got = await ops.get(client, "consult", id);
  if (!got.ok) return marketingRefuse("store-failed", got.message);
  const bad = await marketingTalkFollow(ops as Tx, got.record,
    got.version, at);
  if (bad !== null) return bad;
  const now = await ops.get(client, "consult", id);
  return now.ok && (now.record.askerTask !== got.record.askerTask
    || now.record.consultTask !== got.record.consultTask);
}

/** A task was cancelled: whatever its agent still owed a talk from it,
 * or a document it was to use, gets a short task of its own. */
export async function marketingTalksLeftBy(tx: MarketingStoreOps,
  task: MarketingTask, at: MarketingTalkAfter) {
  const l = await tx.list(task.client, "consult", (c) =>
    marketingTalkWaits(c).includes(task.agent)
    && taskOf(c, task.agent) === task.id);
  if (!l.ok) return marketingRefuse("store-failed", l.message);
  const handed = await marketingHandOverLeft(tx, task);
  if (handed === null) {
    return marketingRefuse("store-failed", "no hand-over talks");
  }
  for (const id of [...l.records.map((r) => r.record.id), ...handed]) {
    const r = await again(tx, task.client, id, at);
    if (typeof r !== "boolean") return r;
  }
  return null;
}

/** Each talk that waits in a task now done or cancelled (an answer that
 * came as the run ended, a report still owed): asked again on a talk
 * task, which the orchestrator then runs. How many were. */
export async function marketingTalksTakeUp(ops: MarketingStoreOps,
  client: string, now: string): Promise<number> {
  const l = await ops.list(client, "consult", (c) => c.state !== "confirmed");
  if (!l.ok) return 0;
  let taken = 0;
  for (const { record: c } of l.records) {
    for (const who of marketingTalkWaits(c)) {
      const t = await ops.get(client, "task", taskOf(c, who));
      if (!t.ok || t.record.agent !== who || t.record.artifact === "consult"
        || !["done", "cancelled"].includes(t.record.state)) continue;
      const r = await again(ops, client, c.id,
        { now, period: t.record.period! });
      if (r === true) taken += 1;
    }
  }
  return taken;
}
