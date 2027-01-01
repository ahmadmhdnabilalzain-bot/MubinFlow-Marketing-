// Hand-overs (channel `hand-over`): whoever uses a document in a job
// confirms it. Used means what the task is built from, and what it opens
// with `artifact_read`. The hand-in carries the receiver's own sentence
// for each at that version, or the doubt that goes to its maker. A right
// to read that nobody uses is no talk, and no run is made for any of it.
import { marketingClientOrders, marketingRowsOf } from "./order-of";
import type { MarketingToolEnv } from "./toolhost-types";
import {
  marketingHandOverHold, marketingQuestioned,
} from "./talks-a-held";
import {
  MarketingAgentId, type MarketingRef, type MarketingStoredDocument,
  type MarketingTask, type MarketingUsedRows,
} from "@payroll/contract";
import {
  marketingCatalogueEntry, marketingTalkAgain, marketingTalkConfirm,
  marketingTalkOpen, marketingTalkWaits, type MarketingTalk,
} from "@payroll/engine/marketing";
import {
  marketingOk, marketingRefuse, type MarketingStore, type MarketingStoreOps,
} from "../ports";
import { marketingTalkFollow } from "./talks";
import { marketingHandOverTalkId } from "./talk-ids";
import { marketingPickDoc } from "./doc-pick";
import {
  marketingKept, marketingKeptAll, marketingUnreadTell,
} from "./talks-read";

type Agent = MarketingTask["agent"];
type Rows = NonNullable<MarketingUsedRows>;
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
const talkId = (task: MarketingTask, doc: MarketingStoredDocument) =>
  marketingHandOverTalkId({ client: task.client, doc,
    order: orderOf(task, doc), reader: task.agent });
const name = (r: MarketingRef) => `${r.artifact}@${r.version}`;
const same = (a: MarketingRef, b: MarketingRef) =>
  a.artifact === b.artifact && a.version === b.version;

const UNREAD = "the documents this task uses could not be read";

/** The versions of a document; null when they could not be read. */
async function docsOf(ops: MarketingStoreOps, client: string,
  artifact: string) {
  const l = await marketingKeptAll(ops, client, "document", (d) =>
    d.envelope.artifact === artifact);
  return l.is === "found" ? l.records.map((r) => r.record) : null;
}

/** What a task uses from another seat: not the piece it works on, and
 * nothing the agent made; null when it could not be read. */
async function usedBy(ops: MarketingStoreOps, task: MarketingTask) {
  const out: { ref: MarketingRef; doc: MarketingStoredDocument }[] = [];
  for (const ref of task.builtFrom) {
    // a document listed twice is used once
    if (ref.artifact === task.artifact
      || out.some((u) => same(u.ref, ref))) continue;
    const found = await marketingKeptAll(ops, task.client, "document",
      (d) => d.envelope.artifact === ref.artifact
        && d.envelope.version === ref.version);
    if (found.is === "unread") return null;
    const doc = marketingPickDoc(found.records, task)?.record;
    if (doc && makerOf(doc) !== task.agent) out.push({ ref, doc });
  }
  return out;
}

/** The talk of each document the task uses, opened as handed over. */
export async function marketingHandOverOpen(ops: MarketingStoreOps,
  task: MarketingTask, now: string): Promise<boolean> {
  const used = await usedBy(ops, task);
  if (used === null) return false;
  for (const { ref, doc } of used) {
    const maker = makerOf(doc);
    const talk = { ...marketingTalkOpen({
      id: talkId(task, doc), client: task.client,
      channel: "hand-over", opener: task.agent, to: maker,
      jobNumber: orderOf(task, doc),
      // what happened, not anyone's words: the receiver speaks next
      question: `${maker} handed ${name(ref)} to ${task.agent}.`,
      event: "opener" }, now), ref };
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
  const used = await usedBy(ops, task);
  if (used === null) return null;
  for (const { doc } of used) {
    const id = talkId(task, doc);
    const t = await marketingKept(ops, task.client, "consult", id);
    if (t.is === "unread") return null;
    if (t.is === "found"
      && marketingTalkWaits(t.record).includes(task.agent)) {
      ids.push(id);
    }
  }
  return ids;
}

/** A new task's `todo`, saying how to question what it is built from. */
export async function marketingHandOverTodo(ops: MarketingStoreOps,
  task: MarketingTask): Promise<string> {
  const used = await usedBy(ops, task);
  // inside the write that makes the task: the throw refuses it whole
  if (used === null) throw new Error(UNREAD);
  if (used.length === 0) return task.todo;
  const list = used.map((u) => `${name(u.ref)} (talk "${
    talkId(task, u.doc)}")`).join(", ");
  return "Your hand-in carries `used`: your own sentence "
    + `for each of ${list}, on what you took from it, or \`wrong\` true `
    + "and what is wrong, which goes to its maker. "
      + task.todo;
}

/** The run's task as stored; `none` for a run that holds no task, which
 * has nothing to join or confirm; `lost` when it could not be read. */
async function stored(ops: MarketingStoreOps, t: MarketingTask) {
  const got = await marketingKept(ops, t.client, "task", t.id);
  if (got.is === "found") return got;
  return got.is === "none" ? "none" : "lost";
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
  const used = await usedBy(ops, got.record);
  if (used === null) return UNREAD;
  const orders = await marketingClientOrders(ops, run.client);
  for (const { ref, doc } of used) {
    const all = await docsOf(ops, run.client, ref.artifact);
    if (all === null) return UNREAD;
    const newer = marketingRowsOf(all, doc, orders).mine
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

const sentence = (w: string) => w.trim().toLowerCase();

/** The hand-over talks of the task not yet confirmed, or why one of
 * them cannot be read or still waits for its maker. */
async function unsaid(ops: MarketingStoreOps, task: MarketingTask,
  now: string) {
  const out: { ref: MarketingRef; t: MarketingTalk; version: number }[] = [];
  const used = await usedBy(ops, task);
  if (used === null) return UNREAD;
  for (const { ref, doc } of used) {
    const id = talkId(task, doc);
    const got = await marketingKept(ops, task.client, "consult", id);
    if (got.is !== "found") {
      return `the hand-over of ${name(ref)} could not be read`;
    }
    if (got.record.state === "confirmed") continue;
    if (marketingQuestioned(got.record)) {
      await marketingHandOverHold(ops, task.client, task.id, [id], now);
      return `you have questioned ${name(ref)} (talk "${id}"), here or in `
        + "another task of yours: hand in after the answer; end your run";
    }
    if (!marketingTalkWaits(got.record).includes(task.agent)) {
      return `the hand-over of ${name(ref)} waits for its maker (talk "${
        id}"): hand in after the answer; end your run`;
    }
    out.push({ ref, t: got.record, version: got.version });
  }
  return out;
}

/** Why the rows of a hand-in do not speak for each document used. */
function lacking(open: { ref: MarketingRef }[],
  used: readonly MarketingRef[], rows: Rows): string | null {
  const stray = rows.find((r) => !used.some((u) => same(u, r.ref)));
  if (stray) return `\`used\` names ${name(stray.ref)}, which you did not `
    + "read for this task";
  const none = open.filter((o) => !rows.some((r) => same(r.ref, o.ref)));
  if (none.length > 0) {
    return `add to \`used\` your own sentence for ${none.map((o) =>
      name(o.ref)).join(", ")}: what you took from it, or \`wrong\` true `
      + "and what is wrong";
  }
  const said = rows.map((r) => sentence(r.words));
  return new Set(said).size < said.length
    ? "each document in `used` takes its own sentence" : null;
}

/** Why a doubt has no talk to go up in, or null: one confirmed by
 * another task of the agent would otherwise drop it unsaid. */
function unheard(open: { ref: MarketingRef }[], rows: Rows) {
  const r = rows.find((x) => x.wrong
    && !open.some((o) => same(o.ref, x.ref)));
  return r ? `\`used\` marks ${name(r.ref)} wrong, but its hand-over is `
    + "not open (another task of yours may have confirmed it): put the "
    + "matter to its maker with `consult`, then hand in without `wrong`"
    : null;
}

/** The refusal, after any read that keeps failing is told. */
async function unread(ops: MarketingStore, client: string, now: string,
  why: string) {
  await marketingUnreadTell(ops, client, now);
  return why;
}

/** Why the work may not be handed in yet for want of the receiver's own
 * word, or null. A row marked `wrong` goes back to the maker. */
export async function marketingHandOverRows(ops: MarketingStore,
  run: MarketingTask, rows: Rows, now: string): Promise<string | null> {
  const got = await stored(ops, run);
  if (got === "none") return null;
  if (got === "lost") {
    return unread(ops, run.client, now, "the task could not be read");
  }
  const task = got.record;
  if (!await marketingHandOverOpen(ops, task, now)) {
    return unread(ops, run.client, now, "the documents this task uses "
      + "could not be read, or the hand-over was not kept");
  }
  const open = await unsaid(ops, task, now);
  if (typeof open === "string") {
    return unread(ops, run.client, now, open);
  }
  const bad = lacking(open, task.builtFrom, rows)
    ?? unheard(open, rows);
  if (bad !== null) return bad;
  const doubts = open.flatMap((o) => rows.filter((r) => r.wrong
    && same(r.ref, o.ref)).map((r) => ({ ...o, words: r.words })));
  for (const d of doubts) {
    const m = marketingTalkAgain(d.t, task.agent, d.words, now);
    if (!m.ok) return `${name(d.ref)}: ${m.why}`;
    const w = await ops.transaction(task.client, async (tx) =>
      await marketingTalkFollow(tx, m.talk, d.version,
        { now, period: task.period! }) ?? marketingOk({}));
    if (w.ok) {
      await marketingHandOverHold(ops, task.client, task.id,
        [d.t.id], now);
    } else {
      return `the hand-over of ${name(d.ref)} moved while you spoke `
        + `(${w.message}): hand in again`;
    }
  }
  return doubts.length === 0 ? null : `your doubt on ${doubts.map((d) =>
    name(d.ref)).join(", ")} went to the maker: hand in after the answer; `
    + "end your run";
}

/** One talk confirmed in the receiver's words, or why it cannot be. */
async function confirmOne(tx: MarketingStoreOps, task: MarketingTask,
  id: string, words: string | undefined, now: string) {
  const no = () => marketingRefuse("store-failed",
    "the hand-over was not kept");
  const got = await marketingKept(tx, task.client, "consult", id);
  if (got.is !== "found") return no();
  if (got.record.state === "confirmed") return null;
  if (words === undefined || marketingQuestioned(got.record)) return no();
  const m = marketingTalkConfirm(got.record, task.agent, words, now);
  if (!m.ok) return no();
  const w = await tx.replace(task.client, "consult", m.talk, got.version);
  return w.ok ? null : no();
}

/** Each row is the receiver's confirmation of its document, in its own
 * words. What is returned writes them all inside the transaction that
 * files the work: both are on file or neither is, whatever dies, and no
 * other process raises a doubt in between. Undefined when there is
 * nothing to confirm, null when the task cannot be read. */
export async function marketingHandOverConfirm(ops: MarketingStore,
  run: MarketingTask, rows: Rows, now: string):
  Promise<MarketingToolEnv["confirm"] | null> {
  const got = await stored(ops, run);
  if (typeof got === "string") return got === "none" ? undefined : null;
  const used = await usedBy(ops, got.record);
  if (used === null) return null;
  if (used.length === 0) return undefined;
  return async (tx) => {
    for (const { ref, doc } of used) {
      const bad = await confirmOne(tx, got.record,
        talkId(got.record, doc),
        rows.find((r) => same(r.ref, ref))?.words, now);
      if (bad !== null) return bad;
    }
    return null;
  };
}
