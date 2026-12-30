// A run that ends with the move still owed counts against the talk,
<<<<<<< HEAD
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
||||||| merged common ancestors
// however it ended: the seat gets three turns with a talk in hand, then
// the team is told once by name and the talk stays held. The talk ids
// are on the run's record, so the count outlasts a crash and a change of
// task.
import { type MarketingTask } from "@payroll/contract";
import { marketingTalkWaits } from "@payroll/engine/marketing";
import type { MarketingNotify, MarketingStoreOps } from "../ports";
import { marketingToldCut } from "./told-cut";
=======
// however it ended: after three turns with a talk in hand the seat above
// is called into it, and so on up to the managing director; if they too
// give nothing, the operations manager is alarmed and the talk's task
// comes back by itself. The count never ends, holds or closes a talk.
// The talk ids are on the run's record, so the count outlasts a crash.
import {
  MARKETING_QUIET_SECONDS, marketingSeatsAbove, type MarketingConsult,
  type MarketingTask,
} from "@payroll/contract";
import {
  marketingTalkEvent, marketingTalkRaise, marketingTalkRuled,
  marketingTalkWaits,
} from "@payroll/engine/marketing";
import {
  marketingOk, marketingRefuse, type MarketingClock,
  type MarketingNotify, type MarketingStore, type MarketingStoreOps,
} from "../ports";
import { marketingTalkFollow } from "./talks";
import { marketingTalkStuck } from "./talks-alarm";
import { marketingToldCut } from "./told-cut";
>>>>>>> origin/claude/w-fourth-join

export const MARKETING_TALK_UNCLOSED_TURNS = 3;
export const MARKETING_TALK_UNCLOSED = "ended with a talk still open";

/** When a talk every seat was silent on comes back, one turn each: the
 * silent call's own wait, then an hour, then every six hours. */
const COMES_BACK_MS = [MARKETING_QUIET_SECONDS * 1000, 3_600_000,
  21_600_000];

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

<<<<<<< HEAD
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
||||||| merged common ancestors
/** Once the turns are used up, the team is told, once for each talk, by
 * the talk and the two who hold it. */
=======
const CALLED = "Three turns ended without the move owed: the seat "
  + "above is called in.";

/** The seat that joins when `silent` gives nothing: the one above both
 * sides, then each seat above that. Undefined: nobody is left. */
function calledIn(t: MarketingConsult, silent: string):
  MarketingConsult | undefined {
  let up = t;
  if (t.ruler === undefined) {
    const raised = marketingTalkRaise(t);
    if (!raised.ok) return undefined;
    up = raised.talk;
  } else if (t.ruler !== silent || marketingTalkRuled(t)) return undefined;
  if (up.ruler !== silent) return up;
  const above = marketingSeatsAbove(silent)[0] as typeof t.ruler;
  return above === undefined ? undefined : { ...up, ruler: above };
}

/** Calls the next seat in, the talk staying open. The call is filed as
 * an event, so that seat's task is its own, not the silent seat's. */
async function callManager(store: MarketingStore, client: string,
  id: string, silent: string,
  at: { now: string; period: string }): Promise<boolean> {
  const r = await store.transaction(client, async (tx) => {
    const got = await tx.get(client, "consult", id);
    if (!got.ok) return marketingRefuse("store-failed", got.message);
    const up = calledIn(got.record, silent);
    if (!up) return marketingRefuse("store-failed", "nobody above");
    const noted = marketingTalkEvent(up, silent, CALLED, at.now);
    return await marketingTalkFollow(tx, noted, got.version, at)
      ?? marketingOk({});
  });
  return r.ok;
}

/** The alarm's own talk raises no alarm about itself. */
const isAlarm = (c: MarketingConsult) => c.channel === "escalation"
  && c.asker === "account-manager" && c.to === "operations-manager";

/** Once the turns are used up, the next seat is called in, or, nobody
 * left, the operations manager is alarmed; the team is told once. */
>>>>>>> origin/claude/w-fourth-join
export async function marketingTellUnclosed(
<<<<<<< HEAD
  p: { store: MarketingStoreOps; clock: Pick<MarketingClock, "now"> },
||||||| merged common ancestors
  p: { store: MarketingStoreOps; notify: MarketingNotify },
=======
  p: { store: MarketingStore; notify: MarketingNotify;
    clock: MarketingClock },
>>>>>>> origin/claude/w-fourth-join
  client: string, taskId: string): Promise<void> {
  const t = await marketingKept(p.store, client, "task", taskId);
  if (t.is !== "found") return;
  const owed = await marketingTalkTurns(p.store, t.record);
<<<<<<< HEAD
  if (!owed?.spent) return;
  const now = await p.clock.now();
  if (!now.ok) throw new Error("no clock: a held talk was not told");
||||||| merged common ancestors
  if (!owed.spent) return;
=======
  if (!owed.spent) return;
  const now = await p.clock.now();
  if (!now.ok) return;
  const at = { now: now.instant, period: t.record.period };
>>>>>>> origin/claude/w-fourth-join
  for (const c of owed.talks) {
<<<<<<< HEAD
    await silence(p.store, client, c.id, t.record.agent, now.instant);
    const what = marketingShown(`${c.asker} with ${c.to}: ${
      t.record.agent} ended its turns with the talk still open`
      + await marketingUnreadSaid(p.store, client), 400);
    if (!await marketingAboutHeld(p.store, c)
      && !await marketingTalkHeldAlarm(p.store as MarketingStore, client, c,
        what, now.instant, undefined, "talk-open")) {
      throw new Error(`no alarm could be raised on talk ${c.id}`);
    }
||||||| merged common ancestors
    await p.notify.put(client, { to: { kind: "operator" },
      kind: "operator-advice",
      refersTo: [c.id, `${c.asker}-with-${c.to}`],
      idempotencyKey: `talk-unclosed-${c.id}` });
=======
    const called = await callManager(p.store, client, c.id,
      t.record.agent, at);
    if (!called && !isAlarm(c)) {
      await marketingTalkStuck(p.store, client, c.id, `No seat up the `
        + `chart moved talk ${c.id} (${c.asker} with ${c.to}): a fault of `
        + "the machine, not of the talk.", { ...at,
        jobNumber: c.jobNumber });
    }
    await p.notify.put(client, { to: { kind: "operator" },
      kind: "operator-advice",
      refersTo: [c.id, `${c.asker}-with-${c.to}`],
      idempotencyKey: `talk-unclosed-${c.id}` });
>>>>>>> origin/claude/w-fourth-join
  }
}

/** When a task blocked on a silent talk comes back; undefined where it
 * waits for something else. */
export async function marketingTalkDueAt(ops: MarketingStoreOps,
  task: MarketingTask, since: string): Promise<string | undefined> {
  const talks = await marketingTalksOwed(ops, task);
  const used: number[] = [];
  for (const c of talks) {
    used.push(await turnsUsed(ops, task.client, task.agent, c.id));
  }
  const extra = Math.min(...used) - MARKETING_TALK_UNCLOSED_TURNS;
  if (used.length === 0 || extra < 0) return undefined;
  const wait = COMES_BACK_MS[Math.min(extra, COMES_BACK_MS.length - 1)]!;
  return new Date(Date.parse(since) + wait).toISOString();
}
