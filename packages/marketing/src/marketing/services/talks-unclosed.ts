// A run that ends with the move still owed counts against the talk,
// however it ended: the seat gets three turns with a talk in hand, then
// the team is told once by name and the talk stays held. The talk ids
// are on the run's record, so the count outlasts a crash and a change of
// task.
import { type MarketingTask } from "@payroll/contract";
import {
  marketingTalkDue, marketingTalkFiled, marketingTalkWaits,
} from "@payroll/engine/marketing";
import type { MarketingNotify, MarketingStoreOps } from "../ports";
import { marketingKept, marketingKeptAll } from "./talks-read";

export const MARKETING_TALK_UNCLOSED_TURNS = 3;
export const MARKETING_TALK_UNCLOSED = "ended with a talk still open";

/** The tasks that exist to carry talks, and nothing else. */
export const marketingTalkTask = (t: MarketingTask) =>
  t.artifact === "consult" || t.artifact === "escalation";

/** The talks that wait for the move of this task's agent; null when
 * they could not be read. */
export async function marketingTalksOwed(ops: MarketingStoreOps,
  task: MarketingTask) {
  const l = await marketingKeptAll(ops, task.client, "consult", (c) =>
    (c.askerTask === task.id || c.consultTask === task.id)
    && (marketingTalkWaits(c).includes(task.agent)
      || (marketingTalkFiled(c) ? c.asker === task.agent
        : marketingTalkDue(c) && c.to === task.agent)));
  return l.is === "found" ? l.records.map((r) => r.record) : null;
}

/** A run's error text, marked with the talks it left owed. */
export const marketingUnclosedMark = (ids: readonly string[],
  why?: string) => `${MARKETING_TALK_UNCLOSED} `
  + ids.join(" ") + (why ? `: ${why}` : "");

/** The runs of the seat that left this talk owed. */
async function turnsUsed(ops: MarketingStoreOps, client: string,
  agent: string, talk: string): Promise<number> {
  const l = await ops.list(client, "agent-run", (r) => r.agent === agent
    && r.errorData?.startsWith(MARKETING_TALK_UNCLOSED) === true
    && r.errorData.includes(talk));
  return l.ok ? l.records.length : 0;
}

/** The talks the task's agent owes a move: whether any turn has been
 * used, and whether every one of them has used all its turns; null
 * when they could not be read, so nothing is decided on the task. */
export async function marketingTalkTurns(ops: MarketingStoreOps,
  task: MarketingTask) {
  const talks = await marketingTalksOwed(ops, task);
  if (talks === null) return null;
  const used: number[] = [];
  for (const c of talks) {
    used.push(await turnsUsed(ops, task.client, task.agent, c.id));
  }
  return { talks, begun: used.some((n) => n > 0),
    spent: used.length > 0
      && used.every((n) => n >= MARKETING_TALK_UNCLOSED_TURNS) };
}

/** Once the turns are used up, the team is told, once for each talk, by
 * the talk and the two who hold it. */
export async function marketingTellUnclosed(
  p: { store: MarketingStoreOps; notify: MarketingNotify },
  client: string, taskId: string): Promise<void> {
  const t = await marketingKept(p.store, client, "task", taskId);
  if (t.is !== "found") return;
  const owed = await marketingTalkTurns(p.store, t.record);
  if (!owed?.spent) return;
  for (const c of owed.talks) {
    await p.notify.put(client, { to: { kind: "operator" },
      kind: "operator-advice",
      refersTo: [c.id, `${c.asker}-with-${c.to}`],
      idempotencyKey: `talk-unclosed-${c.id}` });
  }
}
