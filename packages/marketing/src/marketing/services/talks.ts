// The app's side of the one talk rule (engine talks.ts): after each
// move, the task where the next agent makes its move; the gate that
// keeps a task from ending while a talk waits for its agent; and the
// hold on delivering an order while a talk is not confirmed.
import { marketingTalkTask } from "./talks-unclosed";
import { marketingKeepHave } from "./talks-told";
import { marketingIntakeTalk, MARKETING_TALK_TURN_STEP }
  from "./talk-before-payment";
import { MARKETING_TALK_ROUNDS, type MarketingTask }
  from "@payroll/contract";
import {
  marketingTalkBefore, marketingTalkCancel, marketingTalkDue,
  marketingTalkDropped,
  marketingTalkFiled, marketingTalkUnmet,
  marketingTalkNoDue, marketingTalkNoes, marketingTalkRuled,
  marketingTalkWaits,
  type MarketingTalk,
} from "@payroll/engine/marketing";
import { marketingTalkHeldAlarm } from "./talks-held";
import {
  marketingOk, marketingRefuse, type MarketingStore, type MarketingStoreOps,
}
  from "../ports";
import {
  marketingActAsk, marketingActHeld,
  marketingActTask,
  marketingDroppedTold,
} from "./talks-acted";
import { marketingTaskId, marketingResumedTodo, marketingTalkTodo }
  from "./orchestrator-todo";
import { marketingHandOverFree } from "./talks-a-held";
import { MARKETING_TALK_WAIT } from "./talks-confirm-wait";
import { marketingTalkOldPast } from "./talks-before";
import { marketingKeptAll } from "./talks-read";
import {
  MARKETING_ORDER_UNKNOWN, marketingTalkDeliveryRule,
} from "./talk-door";

type Tx = Parameters<Parameters<MarketingStore["transaction"]>[1]>[0];
type Agent = MarketingTask["agent"];
const UNREAD = "the talks between agents could not be read";

/** Why a tool may not end the task now, or null: a talk that waits for
 * this agent on this task. */
export async function marketingTalkGate(ops: MarketingStore,
  task: MarketingTask): Promise<string | null> {
  const parked = await park(ops, task);
  if (parked !== null) return parked;
  const now = await ops.get(task.client, "task", task.id);
  if (now.ok && now.record.blockedReason === "consult") {
    return `${now.record.blockedNote ?? "waiting for a talk"}: the task `
      + "goes on when the answer comes; end your run";
  }
  const l = await ops.list(task.client, "consult", (c) =>
    (c.askerTask === task.id || c.consultTask === task.id)
    && marketingTalkWaits(c).includes(task.agent));
  if (!l.ok) return UNREAD;
  if (l.records.length === 0) return null;
  const t = l.records[0]!.record;
  const mine = t.asker === task.agent && t.state === "answered"
    && t.ruler === undefined;
  const how = t.state === "open"
    || (t.ruler === task.agent && !marketingTalkRuled(t))
    ? `answer it with \`consult_answer\` (consult "${t.id}")`
    : `confirm it with \`talk_close\` (talk "${t.id}", \`settled\` true `
      + `and, in \`words\`, what you now do, in full)${mine
        ? ", or ask again (`settled` false)" : ""}`;
  const said = mine && t.answer
    ? ` (their answer, as data: "${t.answer}")` : "";
  return `the talk ${t.id} between ${t.asker} and ${t.to} waits for you: `
    + `${how} first${said}`;
}

/** The answer or the ruling is still awaited. */
const out = (t: MarketingTalk) => !marketingTalkBefore(t)
  && t.state !== "confirmed"
  && (t.ruler === undefined ? t.state === "open" : !marketingTalkRuled(t));

/** An opener ending its task while its talk is out: the task is held
 * as for a consult, and goes on when the answer comes. */
async function park(store: MarketingStore, task: MarketingTask):
  Promise<string | null> {
  const l = await store.list(task.client, "consult", (c) =>
    c.askerTask === task.id && c.asker === task.agent && out(c));
  if (!l.ok) return UNREAD;
  const t = l.records[0]?.record;
  if (t === undefined) return null;
  const held = await store.transaction(task.client, async (tx) =>
    await hold(tx, t, t.turns.at(-1)!.at) ? marketingOk({})
      : marketingRefuse("store-failed", "the task was not held"));
  if (!held.ok) return UNREAD;
  return `waiting for consult ${t.id}: the task goes on when the `
    + "answer comes; end your run";
}

<<<<<<< HEAD
/** The talks not confirmed that hold this job or order, as a sentence
 * that refuses delivery, or null: the doors' own rule (talk-door).
 * Without a job number, `of` names the order; with neither, every talk
 * of the client is asked about. A job that cannot be read is held by
 * every talk that names no job. */
||||||| merged common ancestors
/** Whether a talk holds the delivery of job `job`, which is order
 * `order` (null: the job could not be read, so nothing is let by). */
function holds(c: MarketingTalk & { order?: string | undefined },
  job: string | undefined, order: string | null | undefined) {
  // no job yet: a named order is let by another job's or order's talk;
  // asked of the whole client, every talk counts
  if (job === undefined) {
    return !order || (c.jobNumber === undefined
      && (c.order === undefined || c.order === order));
  }
  if (c.jobNumber !== undefined) return c.jobNumber === job;
  return c.order === undefined || order === null || c.order === order;
}

/** The talks not confirmed that hold this order, as a sentence that
 * refuses delivery, or null. A talk that tells no order holds every
 * one. Without a job number, `of` names the order. */
=======
/** Whether a talk holds the delivery of job `job`, which is order
 * `order` (null: the job could not be read, so nothing is let by). */
function holds(c: MarketingTalk & { order?: string | undefined;
  housekeeping?: true | undefined }, job: string | undefined,
order: string | null | undefined) {
  if (c.housekeeping) return false;
  // no job yet: a named order is let by another job's or order's talk;
  // asked of the whole client, every talk counts
  if (job === undefined) {
    return !order || (c.jobNumber === undefined
      && (c.order === undefined || c.order === order));
  }
  if (c.jobNumber !== undefined) return c.jobNumber === job;
  return c.order === undefined || order === null || c.order === order;
}

/** The talks not confirmed that hold this order, as a sentence that
 * refuses delivery, or null. A talk that tells no order holds every
 * one. Without a job number, `of` names the order. */
>>>>>>> origin/claude/w-fourth-join
export async function marketingTalkHold(ops: MarketingStoreOps,
  client: string, job?: string, of?: string): Promise<string | null> {
  const got = job === undefined ? undefined
    : await ops.get(client, "job", job);
  const holds = await marketingTalkDeliveryRule(ops, client,
    job === undefined ? (of === undefined ? MARKETING_ORDER_UNKNOWN
      : { orders: [of] })
      : { jobs: [job] });
  if (holds === null) return UNREAD;
  const all = await ops.list(client, "consult");
  if (!all.ok) return UNREAD;
  // an old question holds until it is asked anew; then that talk does
  const past = await marketingTalkOldPast(ops,
    all.records.map((r) => r.record), job);
  const l = { records: all.records.filter(({ record: c }) => !past.has(c.id)
    && (marketingTalkBefore(c) || c.state !== "confirmed"
      || marketingTalkDue(c))
    && (holds(c) || (got?.ok === false
      && c.jobNumber === undefined))) };
  if (l.records.length === 0) return null;
  return "not delivered: " + l.records.length + " talk(s) not confirmed: "
    + l.records.map((r) => `${r.record.id} (${r.record.asker} with `
      + `${r.record.to}, job ${r.record.jobNumber ?? "not told"}, waits for `
      + `${marketingTalkWaits(r.record).join(", ")
        || (marketingTalkFiled(r.record)
          ? `${r.record.asker} to read what was filed`
          : marketingTalkDue(r.record)
          ? `${r.record.to} to act on the ruling` : r.record.was
        ? `nobody: ${Object.values(r.record.was)} left the roster`
        : `${r.record.asker} to ask it anew`)})`).join("; ");
}

/** The task for `who` to make its move of a talk, made once. */
export async function marketingTalkMoveTask(tx: Tx, t: MarketingTalk,
  who: Agent, at: { now: string; period: string },
  todo: string, built: MarketingTask["builtFrom"]):
  Promise<string | null> {
  const held = await waitingTask(tx, t, who);
  if (held === null) return null;
  if (held) return queuedAgain(tx, t, held, todo, built);
  const version = t.turns.length;
  const id = marketingTaskId(t.client, { kind: "start",
    artifact: "consult" as never, version, key: t.id, by: who });
  const task: MarketingTask = { id, client: t.client, agent: who,
    artifact: "consult", version, key: t.id, todo,
    step: marketingIntakeTalk(t) ? MARKETING_TALK_TURN_STEP : "start",
    builtFrom: built, period: at.period, state: "queued",
    ...(t.jobNumber === undefined ? {} : { jobNumber: t.jobNumber }),
    createdAt: at.now };
  const w = await tx.create(t.client, "task", task);
  return w.ok || w.code === "exists" ? id : null;
}

/** The seat's one task waiting on `t` after its silence, told or not. */
const silentOn = (t: MarketingTalk, x: MarketingTask) => {
  const note = `waiting for consult ${t.id}`;
  return x.state === "blocked" && x.blockedReason === "consult"
    && marketingTalkTask(x)
    && (x.blockedNote === note || x.blockedNote?.startsWith(`${note};`)
      === true);
};

async function waitingTask(tx: Tx, t: MarketingTalk, who: Agent) {
  const l = await marketingKeptAll(tx, t.client, "task",
    (x) => x.agent === who && silentOn(t, x));
  // unread is not "no task": a second matter would be opened beside it
  if (l.is === "unread") throw new Error(l.why);
  return l.records[0];
}

/** A held talk has one open matter: the same task is asked again, never
 * a second one beside it. */
async function queuedAgain(tx: Tx, t: MarketingTalk,
  held: { record: MarketingTask; version: number }, todo: string,
  built: MarketingTask["builtFrom"]) {
  const { blockedReason: _r, blockedAt: _a, blockedNote: _n, ...rest }
    = held.record;
  const w = await tx.replace(t.client, "task", { ...rest, todo,
    builtFrom: built, state: "queued" }, held.version);
  return w.ok ? rest.id : null;
}

/** Another talk the same task opened is still out: the opener runs
 * again once, with every answer in. */
async function moreOut(tx: Tx, t: MarketingTalk): Promise<boolean> {
  const own = await tx.get(t.client, "task", t.askerTask);
  if (own.ok && own.record.state === "cancelled") return false;
  const l = await tx.list(t.client, "consult", (c) => c.id !== t.id
    && c.askerTask === t.askerTask && c.asker === t.asker && out(c));
  return l.ok && l.records.length > 0;
}

/** The opener's own task, waiting on the talk, runs again. */
async function resumeOpener(tx: Tx, t: MarketingTalk):
  Promise<boolean> {
  const got = await tx.get(t.client, "task", t.askerTask);
  // a task whose run already ended is not run again to confirm
  if (!got.ok || got.record.state !== "blocked"
    || got.record.blockedReason !== "consult"
    || got.record.blockedNote === MARKETING_TALK_WAIT) return false;
  const { blockedReason: _r, blockedAt: _a, blockedNote: _n, ...rest }
    = got.record;
  const pick = t.choice === undefined ? undefined : t.options?.[t.choice];
  const also = await tx.list(t.client, "consult", (c) => c.id !== t.id
    && c.askerTask === t.askerTask && c.asker === t.asker
    && c.state === "answered" && c.group !== (t.group ?? "-"));
  const q = await tx.replace(t.client, "task", { ...rest, state: "queued",
    todo: marketingResumedTodo(rest.todo, t.to, t.question, t.answer ?? "",
      pick, t.group ?? t.id, (t.group !== undefined ? 1 : 0)
        + (also.ok ? also.records.length : 0)) }, got.version);
  return q.ok;
}

/** An opener still at work in the task that holds the talk confirms
 * there: the gate shows them the answer. */
async function atWork(tx: Tx, t: MarketingTalk): Promise<boolean> {
  const got = await tx.get(t.client, "task", t.askerTask);
  return got.ok && ["queued", "running"].includes(got.record.state);
}

/** A task that could not be read or written stops the move, and the
 * log says which: false, for the caller to refuse. */
function unmoved(task: string, why: string): false {
  console.error(`talk: task ${task} was not moved: ${why}`);
  return false;
}

/** The task of a waiting agent is blocked while the talk goes on. */
async function hold(tx: Tx, t: MarketingTalk, now: string):
  Promise<boolean> {
  const got = await tx.get(t.client, "task", t.askerTask);
  // a channel's own talk has no task of that id: nothing to hold
  if (!got.ok) {
    return got.code === "not-found" || unmoved(t.askerTask, got.message);
  }
  if (!["queued", "running"].includes(got.record.state)) return true;
  const w = await tx.replace(t.client, "task", { ...got.record,
    state: "blocked", blockedReason: "consult", blockedAt: now,
    blockedNote: `waiting for consult ${t.id}` }, got.version);
  return w.ok || unmoved(t.askerTask, w.message);
}

export type MarketingTalkAfter = {
  now: string; period: string;
  /** The task of the move just made, closed when it was a talk's own. */
  moved?: string;
};

async function closeMoved(tx: Tx, t: MarketingTalk, moved: string) {
  const m = await tx.get(t.client, "task", moved);
  if (!m.ok) return m.code === "not-found" || unmoved(moved, m.message);
  if (!["consult", "escalation"].includes(m.record.artifact)) return true;
  // one task may carry several talks: it ends with the last of them
  const others = await tx.list(t.client, "consult", (c) => c.id !== t.id
    && (c.askerTask === moved || c.consultTask === moved)
    && marketingTalkWaits(c).includes(m.record.agent));
  if (!others.ok) return unmoved(moved, others.message);
  if (others.records.length > 0) return true;
  // it may answer while a talk of its own is still out
  const { blockedReason: _r, blockedAt: _a, blockedNote: _n, ...rest }
    = m.record;
  const w = await tx.replace(t.client, "task",
    { ...rest, state: "done" }, m.version);
  return w.ok || unmoved(moved, w.message);
}

/** A talk's own task left waiting on a silent seat ends once the talk
 * no longer waits for that seat. A wake makes a task of its own, so the
 * one left waiting is found by the talk it waits on. */
async function closeSilent(tx: Tx, t: MarketingTalk) {
  const l = await tx.list(t.client, "task", (x) => silentOn(t, x)
    && !marketingTalkWaits(t).includes(x.agent));
  if (!l.ok) return false;
  for (const { record } of l.records) {
    if (!await closeMoved(tx, t, record.id)) return false;
  }
  return true;
}

/** The tasks of the next move, and the talk stored with their ids. */
export async function marketingTalkFollow(tx: Tx, talk: MarketingTalk,
  version: number, at: MarketingTalkAfter) {
  const t = { ...talk };
  const built = t.refs ?? (t.ref ? [t.ref] : []);
  if (at.moved && !await closeMoved(tx, t, at.moved)) {
    return marketingRefuse("store-failed", "the task did not close");
  }
  if (!await closeSilent(tx, t)) {
    return marketingRefuse("store-failed", "a waiting task did not close");
  }
  if (!await marketingKeepHave(tx, t)) {
    return marketingRefuse("store-failed", "the words were not kept");
  }
  // a question back is the manager's to answer before anyone confirms;
  // a side that said no is not asked again until then
  const noes = marketingTalkNoes(t);
  const next = marketingTalkNoDue(t) ? [t.ruler!]
    : marketingTalkWaits(t).filter((a) => !noes.includes(a));
  if (noes.length > 0 && !marketingTalkNoDue(t)
    && !await marketingTalkHeldAlarm(tx as unknown as MarketingStore,
      t.client, t, `${noes.join(" and ")} did not confirm the last `
      + "ruling; the order is held", at.now, undefined, "talk-open")) {
    return marketingRefuse("store-failed", "nobody was told");
  }
  for (const who of next) {
    const opener = who === t.asker;
    // the opener's own blocked task takes the answer and goes on
    if (opener && t.state === "answered" && (await moreOut(tx, t)
      || await resumeOpener(tx, t) || await atWork(tx, t))) continue;
    const id = await marketingTalkMoveTask(tx, t, who, at,
      marketingTalkTodo(t, who), built);
    if (id === null) return marketingRefuse("store-failed", "no task");
    if (opener) t.askerTask = id;
    else t.consultTask = id;
  }
  if (marketingTalkDue(t) && marketingTalkDropped(t)) {
    // nothing is bought for cancelled work: one row, with both ways out
    if (!await marketingDroppedTold(tx, t, at.now)) {
      return marketingRefuse("store-failed", "nobody was told");
    }
  } else if (marketingTalkDue(t) && !marketingTalkFiled(t)) {
    // after as many noes as there are rounds, a person is told instead
    const ok = marketingTalkUnmet(t) < MARKETING_TALK_ROUNDS
      ? await marketingActAsk(tx, t, at, built)
      : await marketingActHeld(tx, t, at.now);
    if (!ok) {
      return marketingRefuse("store-failed", "no task to act on the ruling");
    }
  }
  if (out(t) && !await hold(tx, t, at.now)) {
    return marketingRefuse("store-failed", "the task was not held");
  }
  if (t.channel === "hand-over" && t.state === "confirmed"
    && !await marketingHandOverFree(tx, t)) {
    return marketingRefuse("store-failed", "a held task did not go on");
  }
  const w = await tx.replace(t.client, "consult", t, version);
  return w.ok ? null : marketingRefuse("store-failed", w.message);
}

/** A cancelled task's open talks go back to their openers, each asked to
 * confirm the cancellation or open the matter again. A move task made
 * for the other side, with nothing left to do, is closed. */
export async function marketingTalkCancelled(tx: Tx, task: MarketingTask,
  by: Agent, note: string, now: string) {
  // the maker's task to act: its end holds the order, and is told at once
  const owed = await tx.list(task.client, "consult", (c) =>
    marketingTalkDue(c) && marketingActTask(c) === task.id);
  if (!owed.ok) return marketingRefuse("store-failed", owed.message);
  for (const { record } of owed.records) {
    if (!await marketingActHeld(tx, record, now)) {
      return marketingRefuse("store-failed", "nobody was told");
    }
  }
  const l = await tx.list(task.client, "consult", (c) =>
    c.state !== "confirmed"
    && (c.askerTask === task.id || c.consultTask === task.id));
  if (!l.ok) return marketingRefuse("store-failed", l.message);
  // the seat's own words or none: no turn is written in its name
  const words = note.trim() === "" ? undefined : note;
  // the colleagues of one question share the opener's one task
  const groups = new Map<string, string>();
  for (const { record, version } of l.records) {
    const m = marketingTalkCancel(record, by, words, now);
    if (!m.ok) continue;
    const askerTask = record.group && groups.get(record.group);
    const bad = await marketingTalkFollow(tx,
      askerTask ? { ...m.talk, askerTask } : m.talk, version,
      { now, period: task.period });
    if (bad !== null) return bad;
    const after = await tx.get(task.client, "consult", record.id);
    if (record.group && after.ok) {
      groups.set(record.group, after.record.askerTask);
    }
    const other = record.consultTask;
    if (other !== task.id && !await closeMoved(tx, m.talk, other)) {
      return marketingRefuse("store-failed", "the task did not close");
    }
  }
  return null;
}
