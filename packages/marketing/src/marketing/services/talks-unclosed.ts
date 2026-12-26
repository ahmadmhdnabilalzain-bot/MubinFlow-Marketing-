// A run that ends with the move still owed counts against the talk,
// however it ended: the seat gets three turns with a talk in hand, then
// the team is told once by name and the talk stays held. The talk ids
// are on the run's record, so the count outlasts a crash and a change of
// task.
import { type MarketingTask } from "@payroll/contract";
import {
  marketingTalkDue, marketingTalkSilent, marketingTalkUnheard,
  marketingTalkWaits, type MarketingTalk,
} from "@payroll/engine/marketing";
import type {
  MarketingClock, MarketingNotify, MarketingStore, MarketingStoreOps,
} from "../ports";
import {
  marketingAboutHeld, marketingTalkHeldAlarm,
} from "./talks-held";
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
    && (marketingTalkWaits(c).includes(task.agent)
      || (marketingTalkDue(c) && c.to === task.agent)));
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
    times: Math.max(0, ...used),
    spent: used.length > 0
      && used.every((n) => n >= MARKETING_TALK_UNCLOSED_TURNS) };
}

/** Turns used up without a word is silence, and is written on the talk:
 * the clock then comes back to it (talks-wake.ts). */
async function silence(ops: MarketingStoreOps, client: string, id: string,
  who: string, at: string): Promise<void> {
  const got = await ops.get(client, "consult", id);
  if (!got.ok) throw new Error(got.message);
  let t: MarketingTalk = got.record;
  while (!marketingTalkSilent(t, who)) {
    const next = marketingTalkUnheard(t, who, at);
    if (next === t) break;
    t = next;
  }
  if (t === got.record) return;
  const w = await ops.replace(client, "consult", t, got.version);
  if (!w.ok) throw new Error(w.message);
}

/** Once the turns are used up, the silent seat is marked, and the account
 * manager and the operator are told, once for each talk. */
export async function marketingTellUnclosed(
  p: { store: MarketingStoreOps; notify: MarketingNotify;
    clock: MarketingClock },
  client: string, taskId: string): Promise<void> {
  const t = await p.store.get(client, "task", taskId);
  if (!t.ok) return;
  const owed = await marketingTalkTurns(p.store, t.record);
  if (!owed.spent) return;
  const now = await p.clock.now();
  if (!now.ok) throw new Error("no time to mark the silence at");
  for (const c of owed.talks) {
    await silence(p.store, client, c.id, t.record.agent, now.instant);
    if (!await marketingAboutHeld(p.store, c)
      && !await marketingTalkHeldAlarm(p.store as MarketingStore, client, c,
      `talk ${c.id}: ${t.record.agent} said nothing and is asked again`,
      now.instant)) throw new Error(`talk ${c.id}: nobody was told`);
    await p.notify.put(client, { to: { kind: "operator" },
      kind: "operator-advice",
      refersTo: [c.id, `${c.asker}-with-${c.to}`],
      idempotencyKey: `talk-unclosed-${c.id}` });
  }
}
