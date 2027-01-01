// The steps a consult calls for: the colleague's answer to each open
// consult. Like the figures' steps, one task each, made when the
// question was asked (by the tool host), run once, closed on the answer.
import { marketingGoneTalks } from "./slot-live";
import {
  marketingTalkDue, marketingTalkFiled, marketingTalkNoes,
  marketingTalkWaits, type MarketingStep,
} from "@payroll/engine/marketing";
import type { MarketingStoreOps } from "../ports";
import { marketingAskAnswered } from "./asked-row";
import { MARKETING_REDO_STEP } from "./talks-acted";
import { marketingTalkTask } from "./talks-unclosed";
import { marketingKept, marketingKeptAll } from "./talks-read";

/** The talks not ended of a client, whatever period they began in, as steps
 * of this one for the agents whose move they wait for: a move lost with
 * its run is taken up again, and one whose run ended without it shows as
 * stuck. An opener with another answer still out is not yet due. */
export async function marketingConsultSteps(ops: MarketingStoreOps,
  client: string, period: string, noPlan = false):
  Promise<MarketingStep[]> {
  const l = await marketingKeptAll(ops, client, "consult",
    (c) => c.state !== "confirmed");
  if (l.is === "unread") return [];
  // whatever period it was asked in: a talk does not end with a month
  const tasks = await marketingKeptAll(ops, client, "task",
    marketingTalkTask);
  if (tasks.is === "unread") return [];
  const mine = new Map(tasks.records.map((t) => [t.record.id, t.record]));
  const notDue = (c: (typeof l.records)[number]["record"]) =>
    l.records.some(({ record: o }) => o.id !== c.id && o.state === "open"
      && o.askerTask === c.askerTask && o.asker === c.asker);
  // a task may carry several talks: one step for it
  const steps = new Map<string, MarketingStep>();
  const all = await marketingKeptAll(ops, client, "consult", () => true);
  if (all.is === "unread") return [];
  const gone = await marketingGoneTalks(ops, client,
    all.records.map((r) => r.record));
  for (const { record: c } of l.records) {
    if (gone.has(c.id)) continue;
    const noes = marketingTalkNoes(c);
    for (const who of marketingTalkWaits(c)) {
      // a side that said no is not asked again on the old ruling
      if (noes.includes(who)) continue;
      // the opener's turn waits while another of its talks is open
      if (who === c.asker && c.state === "answered" && notDue(c)) continue;
      const task = mine.get(who === c.asker ? c.askerTask : c.consultTask);
      if (task?.agent !== who) continue;
      // an escalation's task has the id it was made with, told here
      const step: MarketingStep & { task?: string } = { kind: "start",
        artifact: task.artifact as never, version: task.version, period,
        key: task.key ?? c.id, by: who,
        ...(task.artifact === "escalation" ? { task: task.id } : {}) };
      steps.set(task.id, step);
    }
  }
  // a person has answered: the asking agent's work is due
  for (const t of mine.values()) {
    if (!marketingAskAnswered(t)) continue;
    const step: MarketingStep & { task: string } = { kind: "start",
      artifact: "escalation" as never, version: t.version, period,
      key: t.key!, by: t.agent as never, task: t.id };
    steps.set(t.id, step);
  }
  // with no plan to step them, an answered maker's own task goes on here
  if (noPlan) {
    for (const { record: c } of l.records) {
      if (c.state !== "answered" || gone.has(c.id)) continue;
      const t = await marketingKept(ops, client, "task", c.askerTask);
      if (t.is !== "found" || t.record.state !== "queued"
        || marketingTalkTask(t.record)) continue;
      const step: MarketingStep & { task: string } = {
        kind: t.record.step as "submit",
        artifact: t.record.artifact as never, version: t.record.version,
        period: t.record.period!, by: t.record.agent as never,
        task: t.record.id,
        ...(t.record.key === undefined ? {} : { key: t.record.key }) };
      steps.set(t.record.id, step);
    }
  }
  // a ruling to act on: the talk has ended, its maker's task has not
  const owed = await marketingKeptAll(ops, client, "consult",
    marketingTalkDue);
  if (owed.is === "unread") return [...steps.values()];
  for (const { record: c } of owed.records) {
    if (gone.has(c.id)) continue;
    const read = marketingTalkFiled(c);
    const t = await marketingKept(ops, client, "task", read ? c.askerTask
      : c.consultTask);
    // the maker's is a task on a document or a tool's redo, never a
    // question's own; the asker's is one of the talk
    if (t.is !== "found" || t.record.agent !== (read ? c.asker : c.to)
      || (!read && t.record.artifact === "consult"
        && t.record.step !== MARKETING_REDO_STEP)
      || ["done", "cancelled"].includes(t.record.state)) continue;
    const step: MarketingStep & { task: string } = {
      kind: t.record.step as "submit",
      artifact: t.record.artifact as never, version: t.record.version,
      period, by: t.record.agent as never, task: t.record.id,
      ...(t.record.key === undefined ? {} : { key: t.record.key }) };
    steps.set(t.record.id, step);
  }
  return [...steps.values()];
}
