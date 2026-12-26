// The task of a held row: asked again on the one clock while the row is
// open, always the same task. Every run of it is one asking.
import type { MarketingTask } from "@payroll/contract";
import type { MarketingStoreOps } from "../ports";
import { marketingTalkWakeSlot } from "@payroll/engine/marketing";
import { marketingAlarmStepKey } from "./orchestrator-figures";

/** "run" or "wait" for a held row's task; undefined for another task.
 * A task at work, or waiting on budget or a talk, is left to its own. */
export async function marketingHeldTurn(tx: MarketingStoreOps,
  task: MarketingTask, runs: number, now: string):
  Promise<"run" | "wait" | undefined> {
  if (task.artifact !== "escalation" || task.key === undefined
    || task.state === "running" || task.state === "cancelled"
    || (task.state === "blocked" && task.blockedReason !== "no-progress"
      && task.blockedReason !== "failed-run")) return undefined;
  const l = await tx.list(task.client, "alarm", (a) => a.held !== undefined
    && a.answer === undefined && marketingAlarmStepKey(a) === task.key);
  const a = l.ok ? l.records[0]?.record : undefined;
  if (a === undefined) return undefined;
  return runs < askings(a.raisedAt, now) ? "run" : "wait";
}

/** Three askings at once, then one at each slot of the talks' clock. */
function askings(raised: string, now: string): number {
  let n = 3, slot = marketingTalkWakeSlot(raised, undefined);
  while (Date.parse(slot) <= Date.parse(now)) {
    n += 1;
    slot = marketingTalkWakeSlot(raised, slot);
  }
  return n;
}
