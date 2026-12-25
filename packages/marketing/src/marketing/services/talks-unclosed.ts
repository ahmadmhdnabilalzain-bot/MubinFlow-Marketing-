// A run that ends with the move still owed counts against the talk,
// however it ended: after three turns with a talk in hand the manager is
// called into it and the team is told once by name. The count never
// ends, holds or closes a talk. The talk ids are on the run's record, so
// the count outlasts a crash and a change of task.
import { type MarketingTask } from "@payroll/contract";
import {
  marketingTalkEvent, marketingTalkRaise, marketingTalkWaits,
} from "@payroll/engine/marketing";
import {
  marketingOk, marketingRefuse, type MarketingClock,
  type MarketingNotify, type MarketingStore, type MarketingStoreOps,
} from "../ports";
import { marketingTalkFollow } from "./talks";
import { marketingToldCut } from "./told-cut";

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

/** A run's error text, marked with the talks it left owed. */
export const marketingUnclosedMark = (ids: readonly string[],
  why?: string) => marketingToldCut(`${MARKETING_TALK_UNCLOSED} `
  + ids.join(" ") + (why ? `: ${why}` : ""), 500);

/** The runs of the seat that left this talk owed. */
async function turnsUsed(ops: MarketingStoreOps, client: string,
  agent: string, talk: string): Promise<number> {
  const l = await ops.list(client, "agent-run", (r) => r.agent === agent
    && r.errorData?.startsWith(MARKETING_TALK_UNCLOSED) === true
    && r.errorData.includes(talk));
  return l.ok ? l.records.length : 0;
}

/** The talks the task's agent owes a move: whether any turn has been
 * used, and whether every one of them has used all its turns. */
export async function marketingTalkTurns(ops: MarketingStoreOps,
  task: MarketingTask) {
  const talks = await marketingTalksOwed(ops, task);
  const used: number[] = [];
  for (const c of talks) {
    used.push(await turnsUsed(ops, task.client, task.agent, c.id));
  }
  return { talks, begun: used.some((n) => n > 0),
    spent: used.length > 0
      && used.every((n) => n >= MARKETING_TALK_UNCLOSED_TURNS) };
}

const CALLED = "Three turns ended without the move owed: the manager is "
  + "called in.";

/** The seat above both sides joins the talk, which stays open. A talk
 * already with its ruler has nobody to add. The call is filed as an
 * event, so the manager's task is its own, not the silent seat's. */
async function callManager(store: MarketingStore, client: string,
  id: string, silent: string,
  at: { now: string; period: string }): Promise<void> {
  await store.transaction(client, async (tx) => {
    const got = await tx.get(client, "consult", id);
    if (!got.ok) return marketingRefuse("store-failed", got.message);
    const up = marketingTalkRaise(got.record);
    if (!up.ok) return marketingOk({});
    const noted = marketingTalkEvent(up.talk, silent, CALLED, at.now);
    return await marketingTalkFollow(tx, noted, got.version, at)
      ?? marketingOk({});
  });
}

/** Once the turns are used up, the manager is called in and the team is
 * told, once for each talk, by the talk and the two who hold it. */
export async function marketingTellUnclosed(
  p: { store: MarketingStore; notify: MarketingNotify;
    clock: MarketingClock },
  client: string, taskId: string): Promise<void> {
  const t = await p.store.get(client, "task", taskId);
  if (!t.ok) return;
  const owed = await marketingTalkTurns(p.store, t.record);
  if (!owed.spent) return;
  const now = await p.clock.now();
  if (!now.ok) return;
  for (const c of owed.talks) {
    await callManager(p.store, client, c.id, t.record.agent,
      { now: now.instant, period: t.record.period });
    await p.notify.put(client, { to: { kind: "operator" },
      kind: "operator-advice",
      refersTo: [c.id, `${c.asker}-with-${c.to}`],
      idempotencyKey: `talk-unclosed-${c.id}` });
  }
}
