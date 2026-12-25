// A talk task whose run ends without the move it owes is asked again, so
// an open talk is never left with nobody asking: three turns, then the
// team is told once by name and the talk stays held. Each such run is
// marked on its record, so the count outlasts a crash.
import { type MarketingTask } from "@payroll/contract";
import { marketingTalkWaits } from "@payroll/engine/marketing";
import type { MarketingNotify, MarketingStoreOps } from "../ports";

export const MARKETING_TALK_UNCLOSED_TURNS = 3;
export const MARKETING_TALK_UNCLOSED = "ended with a talk still open";

/** The tasks that exist to carry talks, and nothing else. */
export const marketingTalkTask = (t: MarketingTask) =>
  t.artifact === "consult" || t.artifact === "escalation";

/** The talks that wait for the move of this task's agent. */
export async function marketingTalksOwed(ops: MarketingStoreOps,
  task: MarketingTask) {
  const l = await ops.list(task.client, "consult", (c) =>
    (c.askerTask === task.id || c.consultTask === task.id)
    && marketingTalkWaits(c).includes(task.agent));
  return l.ok ? l.records.map((r) => r.record) : [];
}

/** The runs of the task that ended without the move. */
export async function marketingUnclosedRuns(ops: MarketingStoreOps,
  task: MarketingTask): Promise<number> {
  const l = await ops.list(task.client, "agent-run", (r) =>
    r.task === task.id && r.errorData === MARKETING_TALK_UNCLOSED);
  return l.ok ? l.records.length : 0;
}

/** Once the turns are used up, the team is told, once for each talk, by
 * the talk and the two who hold it. */
export async function marketingTellUnclosed(
  p: { store: MarketingStoreOps; notify: MarketingNotify },
  client: string, taskId: string): Promise<void> {
  const t = await p.store.get(client, "task", taskId);
  if (!t.ok || !marketingTalkTask(t.record)) return;
  const turns = await marketingUnclosedRuns(p.store, t.record);
  if (turns < MARKETING_TALK_UNCLOSED_TURNS) return;
  for (const c of await marketingTalksOwed(p.store, t.record)) {
    await p.notify.put(client, { to: { kind: "operator" },
      kind: "operator-advice",
      refersTo: [c.id, `${c.asker}-with-${c.to}`],
      idempotencyKey: `talk-unclosed-${c.id}` });
  }
}
