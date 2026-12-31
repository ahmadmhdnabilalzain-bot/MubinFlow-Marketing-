// The one asker of a woken talk whose turn is a task: the silent side's
// seat gets a talk task of its own, with the matter and the missing
// question, and that one task is run. It is never the seat's work task,
// so nothing is made again; an unpaid step stays held.
import {
  marketingTalkCalled, marketingTalkNoes, marketingTalkWaits,
  type MarketingTalk,
} from "@payroll/engine/marketing";
import { marketingTalkTodo } from "./orchestrator-todo";
import { marketingExecuteStep, marketingStepPaid } from "./orchestrator-run";
import type { MarketingWalk } from "./orchestrator";
import type { MarketingWalkEnv } from "./orchestrator-walk";
import { marketingDayPeriodKey } from "@payroll/contract";
import { marketingGulfDay, marketingPeriodAt } from "./period-at";
import { marketingFreeTalkTurn } from "./talk-before-payment";
import { marketingTalkMoveTask } from "./talks";
import { MarketingUnshown } from "./talk-ruler-view";
import { marketingTalkHeldAlarm } from "./talks-held";
import { MarketingUnread } from "./talks-read";
import {
  marketingTalksWake, type MarketingTalkAsker, type MarketingTalkAskers,
  type MarketingTalkWoken,
} from "./talks-wake";

/** The channels whose sides answer in a task: one asker serves them all.
 * A channel after its yes is followed by consult_confirm, as always. An
 * alarm sent up (`alarm-up`) is stored as an escalation. */
export const MARKETING_TALK_TASK_CHANNELS = ["consult", "escalation",
  "hand-over", "review-point", "override", "return",
  "council", "intake-review", "attempt-judge", "intake-watch", "lesson",
  "build-review", "support", "meeting-decisions",
  "meeting-action"] as const;

type Store = MarketingWalkEnv["ports"]["store"];

async function periodOf(store: Store, client: string, t: MarketingTalk,
  now: string): Promise<string> {
  for (const id of [t.askerTask, t.consultTask]) {
    const got = await store.get(client, "task", id);
    if (got.ok && got.record.period) return got.record.period;
  }
  const day = marketingGulfDay(now);
  // with no plan, budget or order holding the day, the day alone (4nr):
  // a paid order's talk never waits for a month
  return await marketingPeriodAt(store, client, day)
    ?? marketingDayPeriodKey(day);
}

/** Places the talk task of `who` and notes it on the talk. */
async function place(store: Store, client: string, id: string,
  who: string, now: string): Promise<string> {
  const got = await store.get(client, "consult", id);
  if (!got.ok) throw new Error(got.message);
  const seat = who as MarketingTalk["asker"];
  // the call is on record before the seat is asked
  const t = { ...marketingTalkCalled(got.record as MarketingTalk, seat,
    seat === got.record.ruler ? "ruling" : "yes", now) };
  const task = await marketingTalkMoveTask(store, t, seat,
    { now, period: await periodOf(store, client, t, now) },
    marketingTalkTodo(t, seat), t.refs ?? (t.ref ? [t.ref] : []))
    .catch(async (e: unknown) => {
      // not ruled unshown: the account manager hears, the clock asks again
      if (e instanceof MarketingUnshown && !(e.why instanceof MarketingUnread)
        && !await marketingTalkHeldAlarm(store, client, t, e.message, now)) {
        throw new Error(`talk ${id}: nobody was told: ${e.message}`);
      }
      throw e;
    });
  if (task === null) throw new Error(`talk ${id}: no task for ${who}`);
  if (seat === t.asker) {
    // the work stays the task that asked, not this talk turn
    t.askedIn ??= t.askerTask;
    t.askerTask = task;
  } else t.consultTask = task;
  const w = await store.replace(client, "consult", t, got.version);
  if (!w.ok) throw new Error(w.message);
  return task;
}

/** Runs one talk task, once; an unpaid step stays held. */
async function runTurn(e: MarketingWalkEnv, client: string, id: string,
  now: string): Promise<void> {
  const store = e.ports.store;
  const got = await store.get(client, "task", id);
  if (!got.ok) throw new Error(got.message);
  const t = got.record, period = t.period!;
  const w: MarketingWalk = { skipped: false, ran: [], stopped: [],
    waiting: [], boundReached: false };
  const free = await marketingFreeTalkTurn(store, client, id);
  if (!free && !await marketingStepPaid(e.ports, e.deps, t, period, w,
    now)) return;
  await marketingExecuteStep(e.ports, e.deps, { task: t, paid: !free,
    step: { kind: "start", artifact: "consult" as never,
      version: t.version, period, by: t.agent,
      ...(t.key === undefined ? {} : { key: t.key }) } }, w);
}

export function marketingTalkTaskAsker(e: MarketingWalkEnv):
  MarketingTalkAsker {
  return async (client, talk, who) => {
    const clock = await e.ports.clock.now();
    if (!clock.ok) throw new Error("no time to ask at");
    const id = await place(e.ports.store, client, talk.id, who,
      clock.instant);
    await runTurn(e, client, id, clock.instant);
  };
}

/** A turn already placed and never run (the reply to a woken side, with
 * no order to walk the client): one a talk a pass. */
async function owed(e: MarketingWalkEnv, client: string, now: string,
  asked: ReadonlySet<string>): Promise<MarketingTalkWoken[]> {
  const store = e.ports.store, ran: MarketingTalkWoken[] = [];
  const l = await store.list(client, "consult", (c) =>
    c.state !== "confirmed" && !asked.has(c.id));
  if (!l.ok) throw new Error(l.message);
  for (const { record: c } of l.records) {
    const noes = marketingTalkNoes(c);
    for (const who of marketingTalkWaits(c)) {
      if (noes.includes(who)) continue;
      const id = who === c.asker ? c.askerTask : c.consultTask;
      const t = await store.get(client, "task", id);
      if (!t.ok || t.record.agent !== who || t.record.state !== "queued"
        || t.record.artifact !== "consult") continue;
      await runTurn(e, client, id, now);
      ran.push({ id: c.id, who });
      break;
    }
  }
  return ran;
}

export const marketingTalkAskers = (e: MarketingWalkEnv):
MarketingTalkAskers => {
  const ask = marketingTalkTaskAsker(e);
  return Object.fromEntries(MARKETING_TALK_TASK_CHANNELS
    .map((c) => [c, ask]));
};

/** The clock's pass over one client, under the walk's own lease, so a
 * turn is never run twice. A client another process holds is left for
 * the next pass. */
export async function marketingWakeClient(e: MarketingWalkEnv,
  client: string, clientAt?: string) {
  const owner = `${e.owner}:wake`, purpose = "orchestrator";
  const clock = await e.ports.clock.now();
  if (!clock.ok) throw new Error("no time to ask at");
  const lease = await e.ports.store.acquireRunLease(e.deps.run, client,
    { owner, ttlSeconds: e.options.leaseSeconds ?? 300, purpose });
  if (!lease.ok) {
    if (lease.code === "lease-held") return null;
    throw new Error(lease.message);
  }
  try {
    const got = await marketingTalksWake(e.ports.store, client,
      clock.instant, marketingTalkAskers(e), clientAt);
    const asked = new Set(got.woken.map((w) => w.id));
    return { ...got,
      ran: await owed(e, client, clock.instant, asked) };
  } finally {
    await e.ports.store.releaseRunLease(e.deps.run, client,
      { owner, purpose });
  }
}
