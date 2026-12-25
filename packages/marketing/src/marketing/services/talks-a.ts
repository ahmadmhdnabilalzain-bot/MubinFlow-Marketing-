// Hand-overs (channel `hand-over`): whoever uses a document in a job
// confirms it. Used means what the task is built from, and what it opens
// with `artifact_read`. Handing in the work confirms each of them at that
// version; to question one the receiver asks its maker instead. A right
// to read that nobody uses is no talk, and no run is made for any of it.
import {
  MarketingAgentId, type MarketingRef, type MarketingStoredDocument,
  type MarketingTask,
} from "@payroll/contract";
import {
  marketingCatalogueEntry, marketingTalkConfirm, marketingTalkOpen,
  marketingTalkWaits,
} from "@payroll/engine/marketing";
import type { MarketingStoreOps } from "../ports";
import { marketingKeyedId } from "./common";
import { marketingFitTodo } from "./orchestrator-todo";

type Agent = MarketingTask["agent"];
const PASSED = ["signed-off", "released"];

const makerOf = (d: MarketingStoredDocument): Agent => {
  const a = MarketingAgentId.safeParse(d.envelope.author);
  return a.success ? a.data
    : marketingCatalogueEntry(d.envelope.artifact)!.producer;
};
/** One talk for each order that uses the version, so one order never
 * holds another. The order is the task's, or else the document's. */
const orderOf = (task: MarketingTask, doc: MarketingStoredDocument) =>
  task.jobNumber ?? doc.jobNumber;
const talkId = (task: MarketingTask, ref: MarketingRef,
  doc: MarketingStoredDocument) =>
  marketingKeyedId("handover", task.client, ref.artifact,
    String(ref.version), task.agent, orderOf(task, doc) ?? "");
const name = (r: MarketingRef) => `${r.artifact}@${r.version}`;
const same = (a: MarketingRef, b: MarketingRef) =>
  a.artifact === b.artifact && a.version === b.version;

async function docsOf(ops: MarketingStoreOps, client: string,
  artifact: string) {
  const l = await ops.list(client, "document", (d) =>
    d.envelope.artifact === artifact);
  return l.ok ? l.records.map((r) => r.record) : [];
}

/** What a task uses from another seat: not the piece it works on, and
 * nothing the agent made. */
async function usedBy(ops: MarketingStoreOps, task: MarketingTask) {
  const out: { ref: MarketingRef; doc: MarketingStoredDocument }[] = [];
  for (const ref of task.builtFrom) {
    if (ref.artifact === task.artifact) continue;
    const doc = (await docsOf(ops, task.client, ref.artifact)).find((d) =>
      d.envelope.version === ref.version);
    if (doc && makerOf(doc) !== task.agent) out.push({ ref, doc });
  }
  return out;
}

/** The talk of each document the task uses, opened as handed over. */
export async function marketingHandOverOpen(ops: MarketingStoreOps,
  task: MarketingTask, now: string): Promise<boolean> {
  for (const { ref, doc } of await usedBy(ops, task)) {
    const maker = makerOf(doc);
    const talk = { ...marketingTalkOpen({
      id: talkId(task, ref, doc), client: task.client,
      channel: "hand-over", opener: task.agent, to: maker,
      jobNumber: orderOf(task, doc),
      question: `Is ${name(ref)} received and usable?`,
      answered: `${maker} hands you ${name(ref)}.` }, now), ref };
    const w = await ops.create(task.client, "consult", talk);
    if (!w.ok && w.code !== "exists") return false;
  }
  return true;
}

/** The hand-over talks a task opened and its receiver has not yet
 * confirmed; null when they could not be read. */
export async function marketingHandOverLeft(ops: MarketingStoreOps,
  task: MarketingTask): Promise<string[] | null> {
  const ids: string[] = [];
  for (const { ref, doc } of await usedBy(ops, task)) {
    const id = talkId(task, ref, doc);
    const t = await ops.get(task.client, "consult", id);
    if (!t.ok && t.code !== "not-found") return null;
    if (t.ok && marketingTalkWaits(t.record).includes(task.agent)) {
      ids.push(id);
    }
  }
  return ids;
}

/** A new task's `todo`, saying how to question what it is built from. */
export async function marketingHandOverTodo(ops: MarketingStoreOps,
  task: MarketingTask): Promise<string> {
  const used = await usedBy(ops, task);
  if (used.length === 0) return task.todo;
  const list = used.map((u) => `${name(u.ref)} (talk "${
    talkId(task, u.ref, u.doc)}")`).join(", ");
  return marketingFitTodo("Handing in your work confirms you received "
    + `and could use: ${list}. To question one, ask its maker first: `
    + "`talk_close` with `settled` false. ", task.todo);
}

/** The run's task as stored; `none` for a run that holds no task, which
 * has nothing to join or confirm; `lost` when it could not be read. */
async function stored(ops: MarketingStoreOps, t: MarketingTask) {
  const got = await ops.get(t.client, "task", t.id);
  if (got.ok) return got;
  return got.code === "not-found" ? "none" : "lost";
}

/** A document opened during the task joins what it is built from. */
export async function marketingHandOverRead(ops: MarketingStoreOps,
  run: MarketingTask, doc: MarketingStoredDocument, now: string):
  Promise<boolean> {
  const got = await stored(ops, run);
  if (typeof got === "string") return got === "none";
  const ref = { artifact: doc.envelope.artifact,
    version: doc.envelope.version };
  if (ref.artifact === got.record.artifact
    || makerOf(doc) === got.record.agent) return true;
  if (!got.record.builtFrom.some((b) => same(b, ref))) {
    const task = { ...got.record,
      builtFrom: [...got.record.builtFrom, ref] };
    const w = await ops.replace(run.client, "task", task, got.version);
    if (!w.ok) return false;
    return marketingHandOverOpen(ops, task, now);
  }
  return marketingHandOverOpen(ops, got.record, now);
}

/** Why the work may not be handed in yet, or null: a document it uses
 * has a newer passed version that the task has not opened. */
export async function marketingHandOverMoved(ops: MarketingStoreOps,
  run: MarketingTask): Promise<string | null> {
  const got = await stored(ops, run);
  if (got === "none") return null;
  if (got === "lost") return "the task could not be read";
  for (const { ref, doc } of await usedBy(ops, got.record)) {
    const newer = (await docsOf(ops, run.client, ref.artifact))
      .filter((d) => d.key === doc.key && d.period === doc.period
        && PASSED.includes(d.envelope.status))
      .map((d) => d.envelope.version)
      .filter((v) => v > ref.version);
    const top = Math.max(0, ...newer);
    if (top > 0 && !got.record.builtFrom.some((b) =>
      same(b, { artifact: ref.artifact, version: top }))) {
      return `${ref.artifact} has moved to version ${top} since you took `
        + `up version ${ref.version}: read it with \`artifact_read\`, then `
        + "hand in";
    }
  }
  return null;
}

/** The work is handed in: the receiver's own act confirms each document
 * it used. A talk still waiting for its maker is left open. */
export async function marketingHandOverConfirm(ops: MarketingStoreOps,
  run: MarketingTask, now: string): Promise<boolean> {
  const got = await stored(ops, run);
  if (typeof got === "string") return got === "none";
  const task = got.record;
  if (!await marketingHandOverOpen(ops, task, now)) return false;
  for (const { ref, doc } of await usedBy(ops, task)) {
    const t = await ops.get(task.client, "consult", talkId(task, ref, doc));
    if (!t.ok || !marketingTalkWaits(t.record).includes(task.agent)) {
      continue;
    }
    const m = marketingTalkConfirm(t.record, task.agent,
      `Handed in ${task.artifact} built on ${name(ref)}.`, now);
    if (!m.ok) continue;
    const w = await ops.replace(task.client, "consult", m.talk, t.version);
    if (!w.ok) return false;
  }
  return true;
}
