// A talk whose turn sits in a task that has ended is given a new task:
// an ended, cancelled or finished task never ends or strands a talk.
import {
  marketingAboutHeld, marketingHeldOver, marketingTalkHeldAlarm,
  marketingTalkHeldSubject, marketingTalkRowsOver,
} from "./talks-held";
import { type MarketingTask } from "@payroll/contract";
import {
  marketingTalkAct, marketingTalkBefore, marketingTalkDropped,
  marketingTalkDue, marketingTalkOpen, marketingTalkWaits,
  type MarketingTalk,
} from "@payroll/engine/marketing";
import {
  marketingOk, marketingRefuse, type MarketingStore,
  type MarketingStoreOps,
} from "../ports";
import { marketingHandOverLeft } from "./talks-a";
import { marketingGulfDay, marketingPeriodAt } from "./period-at";
import { marketingTalkFollow, type MarketingTalkAfter } from "./talks";
import { marketingStandingRow } from "./standing-row";
import { MARKETING_TALK_NAME } from "./talk-ids";
import { marketingWhichOrderAgain } from "./which-order";
import {
  marketingTalkAnewId, marketingTalkOldOwed, marketingTalkOldStuck,
} from "./talks-before";
import { marketingActHeld, marketingActTask } from "./talks-acted";
import {
  MARKETING_TALK_WAIT, marketingConfirmedTasksEnd,
} from "./talks-confirm-wait";
import { marketingTalkSettle, marketingTalkStuck } from "./talks-alarm";
import {
  marketingKept, marketingKeptAll, marketingUnreadTell,
} from "./talks-read";

type Tx = Parameters<typeof marketingTalkFollow>[0];

/** The task where `who` makes its move of the talk. */
const taskOf = (t: MarketingTalk, who: string) =>
  who === t.asker ? t.askerTask : t.consultTask;

/** Closes the talk's open row on a task gone or unread. */
async function placed(ops: MarketingStoreOps, client: string,
  c: MarketingTalk, now: string) {
  const subject = marketingTalkHeldSubject(c);
  const row = await ops.get(client, "alarm", `talk-held/${subject}`);
  if (row.ok && row.record.closedAt === undefined
    && row.record.figures.startsWith(`talk ${c.id}: the task of `)
    && !await marketingHeldOver(ops, client, subject,
      "the task is placed", now)) {
    throw new Error(`talk-held/${subject} could not be closed`);
  }
}

/** Follows one talk again; true when a move has a new task. */
async function again(ops: MarketingStoreOps, client: string, id: string,
  at: MarketingTalkAfter) {
  const got = await ops.get(client, "consult", id);
  if (!got.ok) return marketingRefuse("store-failed", got.message);
  const bad = await marketingTalkFollow(ops as Tx, got.record,
    got.version, at);
  if (bad !== null) return bad;
  const now = await ops.get(client, "consult", id);
  return now.ok && (now.record.askerTask !== got.record.askerTask
    || now.record.consultTask !== got.record.consultTask);
}

/** A task was cancelled: a document it was to use still gets its
 * receiver's confirmation, on a short task. The talks asked in the task
 * itself are handed back by `marketingTalkCancelled`. */
export async function marketingTalksLeftBy(tx: MarketingStoreOps,
  task: MarketingTask, at: MarketingTalkAfter) {
  const handed = await marketingHandOverLeft(tx, task);
  if (handed === null) {
    return marketingRefuse("store-failed", "no hand-over talks");
  }
  for (const id of handed) {
    const r = await again(tx, task.client, id, at);
    if (typeof r !== "boolean") return r;
  }
  return null;
}

/** The job and period of an old question: its asker's task's; where that
 * is lost, the colleague's period, else the client's today. */
async function whereAsked(tx: Tx, old: MarketingTalk, now: string) {
  const asked = await tx.get(old.client, "task", old.askerTask);
  if (asked.ok) return asked.record;
  const other = await tx.get(old.client, "task", old.consultTask);
  const period = other.ok ? other.record.period
    : await marketingPeriodAt(tx, old.client, marketingGulfDay(now))
      ?? undefined;
  return { jobNumber: undefined, period };
}

/** A question from before the talk rule, never confirmed, asked anew
 * once. Unanswered: the asker's own words open it and the colleague
 * answers. Answered: the question and answer of then are an event on
 * it, and the asker confirms or asks again. */
async function anew(tx: Tx, old: MarketingTalk, now: string) {
  const id = marketingTalkAnewId(old.client, old.id);
  if ((await tx.get(old.client, "consult", id)).ok) return false;
  // a lost asker's task frees nothing: the same seat asks all the same
  const { jobNumber, period } = await whereAsked(tx, old, now);
  if (period === undefined) return false;
  const then = old.state === "answered"
    ? `Asked before the talk rule and never confirmed. The question: `
      + `"${old.question}" The answer ${old.to} gave then: `
      + `"${old.answer}"` : undefined;
  const same = { id, client: old.client, to: old.to, n: old.n, jobNumber,
    askerTask: old.askerTask, consultTask: old.consultTask };
  // what was said then is filed as an event, never as the asker's words
  const t = then
    ? marketingTalkOpen({ ...same, channel: "consult", opener: old.asker,
      question: then, event: "opener" }, now)
    : marketingTalkOpen({ ...same, channel: "consult", opener: old.asker,
      question: old.question }, now);
  const { options, ref, jobRef } = old;
  const made = await tx.create(old.client, "consult", { ...t,
    question: old.question, matter: old.id,
    ...(options ? { options } : {}),
    ...(ref ? { ref } : {}), ...(jobRef ? { jobRef } : {}) });
  const got = await tx.get(old.client, "consult", id);
  if (!made.ok || !got.ok) return false;
  return await marketingTalkFollow(tx, got.record, got.version,
    { now, period }) === null;
}

/** Every such question of a client; how many were asked anew. */
async function askAnew(store: MarketingStore, client: string,
  now: string): Promise<number> {
  const l = await marketingKeptAll(store, client, "consult");
  const all = l.is === "found" ? l.records.map((r) => r.record) : [];
  const stuck = await marketingTalkOldStuck(store, all);
  for (const { talk, says, releases } of stuck) {
    if (releases && await marketingTalkSettle(store, talk)) continue;
    const at = await whereAsked(store as Tx, talk, now);
    await marketingTalkStuck(store, client, talk.id, says,
      { now, period: at.period,
        jobNumber: talk.jobNumber ?? at.jobNumber }, releases);
  }
  let done = 0;
  // a seat that left the roster can ask nothing: the talk stays held
  for (const record of await marketingTalkOldOwed(store, all)) {
    if (record.was) continue;
    const r = await store.transaction(client, async (tx) =>
      marketingOk({ done: await anew(tx as Tx, record, now) }));
    if (r.ok && r.done) done += 1;
  }
  return done;
}

const ABOUT_A_PIECE = ["hand-over", "review-point", "return", "override"];

/** An open talk about a piece under an old name is found by no run, and
 * none renames it: one row for the account manager, never silence. */
async function oldNames(ops: MarketingStore, client: string,
  open: readonly MarketingTalk[], now: string) {
  const old = open.filter((t) => ABOUT_A_PIECE.includes(t.channel)
    && !t.id.startsWith(MARKETING_TALK_NAME) && !marketingTalkBefore(t));
  for (const t of old) {
    const name = `talk-old-name ${t.id}`;
    if (await marketingStandingRow(ops, client, { subject: name,
      what: name, head: `talk ${t.id} (${t.channel}):`,
      why: "under an old name and not renamed; the way out: "
        + `${t.asker} closes it with talk_close` }, now) === "failed") {
      throw new Error(`no alarm could be raised on talk ${t.id}`);
    }
  }
  // a talk closed or renamed since takes its row with it
  const stand = new Set(old.map((t) => `talk-old-name ${t.id}`));
  const rows = await ops.list(client, "alarm", (a) => !a.closedAt
    && a.subject.startsWith("talk-old-name ") && !stand.has(a.subject));
  for (const { record } of rows.ok ? rows.records : []) {
    await marketingHeldOver(ops, client, record.subject,
      "the talk no longer waits under an old name", now);
  }
}

/** Each talk that waits in a task now done or cancelled (an answer that
 * came as the run ended, a report still owed): asked again on a talk
 * task, which the orchestrator then runs. How many were. */
export async function marketingTalksTakeUp(ops: MarketingStore,
  client: string, now: string): Promise<number> {
  const taken = await takeUp(ops, client, now);
  // the reads made here: a talk's own reads have the talk's row
  await marketingUnreadTell(ops, client, now, (what) =>
    what.startsWith("the consult ") || what.startsWith("the task record "));
  return taken;
}

async function takeUp(ops: MarketingStore, client: string,
  now: string): Promise<number> {
  const l = await marketingKeptAll(ops, client, "consult",
    (c) => c.state !== "confirmed");
  if (l.is === "unread") return 0;
  await marketingConfirmedTasksEnd(ops, client);
  await marketingTalkRowsOver(ops, client, now);
  let taken = await askAnew(ops, client, now);
  // a task to act that ended without the act: never a silent hold
  const owed = await marketingKeptAll(ops, client, "consult",
    marketingTalkDue);
  for (const { record } of owed.is === "found" ? owed.records : []) {
    // cancelled work has its own one row, raised when it was confirmed
    if (marketingTalkDropped(record)) continue;
    const t = await marketingKept(ops, client, "task",
      marketingActTask(record));
    if (t.is === "found"
      && ["done", "cancelled"].includes(t.record.state)) {
      await marketingActHeld(ops, record, now);
    }
  }
  await oldNames(ops, client, l.records.map((r) => r.record), now);
  await marketingWhichOrderAgain(ops, client, now);
  for (const { record: c } of l.records) {
    if (c.unshown) {
      const at = await whereAsked(ops as Tx, c, now);
      if (at.period !== undefined
        && await again(ops, client, c.id,
          { now, period: at.period }) === true) taken += 1;
      continue;
    }
    for (const who of marketingTalkWaits(c)) {
      const t = await ops.get(client, "task", taskOf(c, who));
      // a channel that acts in its own code has no task to look for, and
      // the receiver of a hand-over gets its task only when its turn runs
      if (!t.ok && (marketingTalkAct(c.channel) === "own"
        || (t.code === "not-found" && c.channel === "hand-over"
          && who === c.asker && !c.turns.some((x) => x.by === who)))) {
        continue;
      }
      // the task is there: the row that said it was not has nothing left
      if (t.ok) await placed(ops, client, c, now);
      // a task not found is asked for first: only where one is placed is
      // silence right, for a talk just opened or one about a held row
      const quiet = !t.ok && t.code === "not-found"
        // the event that opens a talk is filed under the answerer and
        // is nothing that seat said or was asked before
        && (!c.turns.some((x, n) => x.by === who
          && (n > 0 || x.kind !== "event"))
          && c.channel === "escalation"
          || await marketingAboutHeld(ops, c));
      const stays = t.ok ? t.record.agent !== who
        || t.record.artifact === "consult"
        || !(["done", "cancelled"].includes(t.record.state)
          || t.record.blockedNote === MARKETING_TALK_WAIT)
        : t.code !== "not-found";
      const r = stays ? undefined : await again(ops, client, c.id,
        { now, period: t.ok ? t.record.period!
          : (await whereAsked(ops as Tx, c, now)).period! });
      // a failed read is never "nothing to do": told, and asked again
      if (!t.ok && (!quiet || r !== true)
        && !await marketingTalkHeldAlarm(ops, client, c,
          `talk ${c.id}: the task of ${who} ${t.code === "not-found"
            ? "is gone" : "cannot be read"}; it is asked again`, now,
          undefined, "talk-open")) {
        throw new Error(`talk ${c.id}: nobody was told`);
      }
      if (r === true) taken += 1;
    }
  }
  return taken;
}
