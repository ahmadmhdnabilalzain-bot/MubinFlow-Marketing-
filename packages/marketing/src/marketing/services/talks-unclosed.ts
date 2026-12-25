// A run that ends with the move still owed counts against the talk,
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

export const MARKETING_TALK_UNCLOSED_TURNS = 3;
export const MARKETING_TALK_UNCLOSED = "ended with a talk still open";

/** When a talk every seat was silent on comes back, one turn each: the
 * silent call's own wait, then an hour, then every six hours. */
const COMES_BACK_MS = [MARKETING_QUIET_SECONDS * 1000, 3_600_000,
  21_600_000];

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
  const at = { now: now.instant, period: t.record.period };
  for (const c of owed.talks) {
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
