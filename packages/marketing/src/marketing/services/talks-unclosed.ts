// A run that ends with the move still owed counts against the talk,
// however it ended: the seat gets three turns with a talk in hand, then
// the team is told once by name and the talk stays held. The talk ids
// are on the run's record, so the count outlasts a crash and a change of
// task.
import { type MarketingTask } from "@payroll/contract";
import {
  marketingTalkDue, marketingTalkFiled, marketingTalkRetries,
  marketingTalkSilent, marketingTalkUnheard, marketingTalkWaits,
  type MarketingTalk,
} from "@payroll/engine/marketing";
import type {
  MarketingClock, MarketingStore, MarketingStoreOps,
} from "../ports";
import {
  marketingAboutHeld, marketingTalkHeldAlarm, marketingTalkHeldSubject,
} from "./talks-held";
import { marketingShown } from "./standing-row";
import {
  marketingKept, marketingKeptAll, marketingUnreadSaid,
} from "./talks-read";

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

/** One hold of a talk: once the account manager releases it, the
 * seat's turns are counted anew. */
const hold = (t: MarketingTalk) => `[${marketingTalkHeldSubject(t)}]`;

/** A run's error text, marked with the talks it left owed. */
export const marketingUnclosedMark = (talks: readonly MarketingTalk[],
  why?: string) => `${MARKETING_TALK_UNCLOSED} `
  + talks.map(hold).join(" ") + (why ? `: ${why}` : "");

/** The runs of the seat that left this hold of the talk owed. */
async function turnsUsed(ops: MarketingStoreOps, client: string,
  agent: string, talk: MarketingTalk): Promise<number> {
  const l = await ops.list(client, "agent-run", (r) => r.agent === agent
    && r.errorData?.startsWith(MARKETING_TALK_UNCLOSED) === true
    && r.errorData.includes(hold(talk)));
  return l.ok ? l.records.length : 0;
}

/** The talks the task's agent owes a move: whether any turn has been
 * used, and whether every one of them has used all its turns. */
export async function marketingTalkTurns(ops: MarketingStoreOps,
  task: MarketingTask) {
  const talks = await marketingTalksOwed(ops, task);
  // unread: nothing is decided on the task
  if (talks === null) return null;
  const used: number[] = [];
  for (const c of talks) {
    used.push(await turnsUsed(ops, task.client, task.agent, c));
  }
  // a released talk has begun too: its turns are counted anew
  return { talks, begun: used.some((n) => n > 0)
    || talks.some((t) => marketingTalkRetries(t) > 0),
    times: Math.max(0, ...used),
    spent: used.length > 0
      && used.every((n) => n >= MARKETING_TALK_UNCLOSED_TURNS) };
}

/** Turns used up without a word is silence, and is written on the talk:
 * the clock then comes back to it (talks-wake.ts). */
async function silence(ops: MarketingStoreOps, client: string, id: string,
  who: MarketingTalk["asker"], at: string): Promise<void> {
  const got = await ops.get(client, "consult", id);
  if (!got.ok) throw new Error(got.message);
  let t: MarketingTalk = got.record;
  // a talk that waits for nothing of theirs holds no silence of theirs
  while (marketingTalkWaits(t).includes(who)
    && !marketingTalkSilent(t, who)) {
    const next = marketingTalkUnheard(t, who, at);
    if (next === t) break;
    t = next;
  }
  if (t === got.record) return;
  const w = await ops.replace(client, "consult", t, got.version);
  if (!w.ok) throw new Error(w.message);
}

/** Once the turns are used up the account manager is told, as of every
 * held talk, by the talk and the two who hold it, and the silent seat is
 * marked. */
export async function marketingTellUnclosed(
  p: { store: MarketingStoreOps; clock: Pick<MarketingClock, "now"> },
  client: string, taskId: string): Promise<void> {
  const t = await marketingKept(p.store, client, "task", taskId);
  if (t.is !== "found") return;
  const owed = await marketingTalkTurns(p.store, t.record);
  if (!owed?.spent) return;
  const now = await p.clock.now();
  if (!now.ok) throw new Error("no clock: a held talk was not told");
  for (const c of owed.talks) {
    await silence(p.store, client, c.id, t.record.agent, now.instant);
    const what = marketingShown(`${c.asker} with ${c.to}: ${
      t.record.agent} ended its turns with the talk still open`
      + await marketingUnreadSaid(p.store, client), 400);
    if (!await marketingAboutHeld(p.store, c)
      && !await marketingTalkHeldAlarm(p.store as MarketingStore, client, c,
        what, now.instant, undefined, "talk-open")) {
      throw new Error(`no alarm could be raised on talk ${c.id}`);
    }
  }
}
