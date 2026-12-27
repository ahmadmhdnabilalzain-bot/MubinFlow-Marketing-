// The press that allows one more take of a run whose result was lost. A
// monthly step of a month that has ended is never placed again, so its
// row closes saying that nothing was bought.
import {
  marketingDayPeriodKey, marketingPeriodHas, marketingPeriodOf,
  type MarketingArtifactId, type MarketingTask,
} from "@payroll/contract";
import { marketingIsPeriodic } from "@payroll/engine/marketing";
import type { MarketingStoreOps } from "../ports";
import { marketingAnswerAlarm } from "./figures-learning";
import { marketingGulfDay, marketingPeriodAt } from "./period-at";
import { marketingHeldOver } from "./talks-held";
import { marketingKept } from "./talks-read";

export const MARKETING_MONTH_CLOSED =
  "This month's work is closed; nothing was bought.";

/** Whether the task's step belongs to a month that has ended. */
export async function marketingTakeOver(store: MarketingStoreOps,
  task: MarketingTask, at: string): Promise<boolean> {
  if (!marketingIsPeriodic(task.artifact as MarketingArtifactId)) {
    return false;
  }
  const day = marketingGulfDay(at);
  const own = marketingPeriodOf(task.period ?? "");
  // one still running or still to come is not over
  if (!own || own.start > day || marketingPeriodHas(task.period!, day)) {
    return false;
  }
  const now = await marketingPeriodAt(store, task.client, day)
    ?? marketingDayPeriodKey(day);
  return task.period !== now;
}

/** Ends the start and its row: nothing is bought for this step. */
export async function marketingCloseTake(store: MarketingStoreOps,
  client: string, task: string, version: number, subject: string,
  at: string): Promise<void> {
  await store.remove(client, "run-start", task, version);
  await marketingHeldOver(store, client, subject, MARKETING_MONTH_CLOSED,
    at);
}

/** A person's press on a lost take's row: one more take is allowed, or
 * the month is closed, or nothing was recorded. */
export async function marketingPressTake(store: MarketingStoreOps,
  client: string, subject: string, id: string, at: string,
  words: string, round = 0): Promise<"allowed" | "closed" | "refused"> {
  const row = await store.get(client, "alarm", `talk-held/${subject}`);
  if (!row.ok || row.record.closedAt !== undefined
    || row.record.answer !== undefined) return "refused";
  const start = await marketingKept(store, client, "run-start", id);
  const task = await marketingKept(store, client, "task", id);
  if (start.is === "unread" || task.is === "unread") return "refused";
  if (start.is === "found" && task.is === "found"
    && await marketingTakeOver(store, task.record, at)) {
    await marketingCloseTake(store, client, id, start.version, subject, at);
    return "closed";
  }
  const w = await marketingAnswerAlarm(store, client, "talk-held", subject,
    at, "account-manager",
    // the button says it buys one more take: the press is the go-on
    { kind: "action", words, goOn: true, round });
  return w.ok ? "allowed" : "refused";
}
