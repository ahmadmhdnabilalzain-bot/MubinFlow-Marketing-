// The app's side of the one talk rule (engine talks.ts): after each
// move, the task where the next agent makes its move; the gate that
// keeps a task from ending while a talk waits for its agent; and the
// hold on delivering an order while a talk is not confirmed.
import { type MarketingTask } from "@payroll/contract";
import {
  marketingTalkWaits, type MarketingTalk,
} from "@payroll/engine/marketing";
import { marketingRefuse, type MarketingStore, type MarketingStoreOps }
  from "../ports";
import { marketingTaskId, marketingResumedTodo, marketingTalkTodo }
  from "./orchestrator-todo";

type Tx = Parameters<Parameters<MarketingStore["transaction"]>[1]>[0];
type Agent = MarketingTask["agent"];

/** Why a tool may not end the task now, or null: a talk that waits for
 * this agent on this task. */
export async function marketingTalkGate(ops: MarketingStoreOps,
  task: MarketingTask): Promise<string | null> {
  const now = await ops.get(task.client, "task", task.id);
  if (now.ok && now.record.blockedReason === "consult") {
    return `${now.record.blockedNote ?? "waiting for a talk"}: the task `
      + "goes on when the answer comes; end your run";
  }
  const l = await ops.list(task.client, "consult", (c) =>
    (c.askerTask === task.id || c.consultTask === task.id)
    && marketingTalkWaits(c).includes(task.agent));
  if (!l.ok || l.records.length === 0) return null;
  const t = l.records[0]!.record;
  const mine = t.asker === task.agent && t.state === "answered"
    && t.ruler === undefined;
  const how = t.state === "open" || (t.ruler === task.agent && !ruledYet(t))
    ? `answer it with \`consult_answer\` (consult "${t.id}")`
    : `confirm it with \`talk_close\` (talk "${t.id}", \`settled\` true `
      + `and one line on what you now do)${mine
        ? ", or ask again (`settled` false)" : ""}`;
  return `the talk ${t.id} between ${t.asker} and ${t.to} waits for you: `
    + `${how} first`;
}

const ruledYet = (t: MarketingTalk) =>
  (t.turns ?? []).some((x) => x.kind === "ruling");

/** The talks of a client that are not confirmed, as a sentence that
 * refuses delivery, or null. */
export async function marketingTalkHold(ops: MarketingStoreOps,
  client: string): Promise<string | null> {
  const l = await ops.list(client, "consult", (c) => c.turns !== undefined
    && c.state !== "confirmed");
  if (!l.ok) return "the talks between agents could not be read";
  if (l.records.length === 0) return null;
  return "not delivered: " + l.records.length + " talk(s) not confirmed: "
    + l.records.map((r) => `${r.record.id} (${r.record.asker} with `
      + `${r.record.to}, waits for ${marketingTalkWaits(r.record)
        .join(", ")})`).join("; ");
}

/** The task for `who` to make its move of a talk, made once. */
async function moveTask(tx: Tx, t: MarketingTalk, who: Agent,
  at: { now: string; period: string },
  todo: string, built: MarketingTask["builtFrom"]):
  Promise<string | null> {
  const version = t.turns!.length;
  const id = marketingTaskId(t.client, { kind: "start",
    artifact: "consult" as never, version, key: t.id, by: who });
  const task: MarketingTask = { id, client: t.client, agent: who,
    artifact: "consult", step: "start", version, key: t.id, todo,
    builtFrom: built, period: at.period, state: "queued",
    createdAt: at.now };
  const w = await tx.create(t.client, "task", task);
  return w.ok || w.code === "exists" ? id : null;
}

/** The opener's own task, waiting on the talk, runs again. */
async function resumeOpener(tx: Tx, t: MarketingTalk):
  Promise<boolean> {
  const got = await tx.get(t.client, "task", t.askerTask);
  if (!got.ok || got.record.state !== "blocked"
    || got.record.blockedReason !== "consult") return false;
  const { blockedReason: _r, blockedAt: _a, blockedNote: _n, ...rest }
    = got.record;
  const pick = t.choice === undefined ? undefined : t.options?.[t.choice];
  const q = await tx.replace(t.client, "task", { ...rest, state: "queued",
    todo: marketingResumedTodo(rest.todo, t.to, t.question, t.answer!,
      pick, t.id) }, got.version);
  return q.ok;
}

/** The task of a waiting agent is blocked while the talk goes on. */
async function hold(tx: Tx, t: MarketingTalk, now: string):
  Promise<void> {
  const got = await tx.get(t.client, "task", t.askerTask);
  if (!got.ok || !["queued", "running"].includes(got.record.state)) return;
  await tx.replace(t.client, "task", { ...got.record, state: "blocked",
    blockedReason: "consult", blockedAt: now,
    blockedNote: `waiting for consult ${t.id}` }, got.version);
}

export type MarketingTalkAfter = {
  now: string; period: string;
  /** The task of the move just made, closed when it was a talk's own. */
  moved?: string;
};

async function closeMoved(tx: Tx, t: MarketingTalk, moved: string) {
  const m = await tx.get(t.client, "task", moved);
  if (!m.ok || !["consult", "escalation"].includes(m.record.artifact)) {
    return true;
  }
  // one task may carry several talks: it ends with the last of them
  const others = await tx.list(t.client, "consult", (c) => c.id !== t.id
    && (c.askerTask === moved || c.consultTask === moved)
    && marketingTalkWaits(c).includes(m.record.agent));
  if (!others.ok || others.records.length > 0) return others.ok;
  return (await tx.replace(t.client, "task",
    { ...m.record, state: "done" }, m.version)).ok;
}

/** The tasks of the next move, and the talk stored with their ids. */
export async function marketingTalkFollow(tx: Tx, talk: MarketingTalk,
  version: number, at: MarketingTalkAfter) {
  const t = { ...talk };
  const built = t.ref ? [t.ref] : [];
  if (at.moved && !await closeMoved(tx, t, at.moved)) {
    return marketingRefuse("store-failed", "the task did not close");
  }
  for (const who of marketingTalkWaits(t)) {
    const opener = who === t.asker;
    // the opener's own blocked task takes the answer and goes on
    if (opener && t.state === "answered" && await resumeOpener(tx, t)) {
      continue;
    }
    const id = await moveTask(tx, t, who, at,
      marketingTalkTodo(t, who), built);
    if (id === null) return marketingRefuse("store-failed", "no task");
    if (opener) t.askerTask = id;
    else t.consultTask = id;
  }
  if (t.state === "open" && t.ruler === undefined) await hold(tx, t, at.now);
  const w = await tx.replace(t.client, "consult", t, version);
  return w.ok ? null : marketingRefuse("store-failed", w.message);
}
