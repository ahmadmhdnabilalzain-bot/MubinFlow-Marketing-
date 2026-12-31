// The three small tools: say how a task stands, hand a matter on, and
// ask a linked platform a read-only question.
import { marketingFirstPart, marketingNextPart, type MarketingPart }
  from "@payroll/contract";
import type {
  MarketingEscalateInput, MarketingPlatformReadInput, MarketingTask,
  MarketingTaskUpdateInput,
} from "@payroll/contract";
import { marketingTalkDue, marketingTalkOpen } from "@payroll/engine/marketing";
import { marketingBriefAsks } from "@payroll/engine/marketing";
import {
  marketingOk, marketingRefuse, type MarketingStore,
} from "../ports";
import { marketingAskBlocked, marketingAskPerson } from "./asked-person";
import { marketingAuditNow, marketingKeyedId } from "./common";
import { marketingPlatformsOf } from "./toolhost-leaders";
import {
  marketingHandUpTodo, marketingOnlyPointer, marketingOtherSides,
  marketingPiece,
} from "./hand-up";
import { refusal } from "./toolhost-refusal";
import { marketingEffortBook } from "./effort";
import { marketingTalksLeftBy } from "./talks-take-up";
import { marketingFiling,
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";
import { marketingTalkCancelled } from "./talks";
import { marketingKeptAll } from "./talks-read";

const STATE = { started: "running", blocked: "waiting-for-person",
  done: "done" } as const;

/** The agents who may cancel a task of the client. */
export const MARKETING_CANCELLERS: readonly string[] =
  ["project-manager", "operations-manager"];

/** `task_update`: the state of the caller's own task. Only the project
 * manager and the operations manager may also cancel one, with a
 * reason; a cancelled task is never reopened. */
export async function marketingToolTask(env: MarketingToolEnv,
  i: MarketingTaskUpdateInput): Promise<MarketingToolAnswer> {
  const { run, ports } = env;
  if (i.client !== run.client) {
    return marketingToolNo("other-client", "not the task's client");
  }
  const cancel = i.status === "cancelled";
  if (cancel && !MARKETING_CANCELLERS.includes(run.agent)) {
    return marketingToolNo("not-your-task", "only the project manager "
      + "and the operations manager cancel a task");
  }
  if (i.task !== run.task.id && !cancel) {
    return marketingToolNo("not-your-task", "not your task");
  }
  const r = await marketingFiling(env, (tx) =>
    cancel ? cancelTask(env, tx, i) : setOwn(env, tx, i));
  if (r.ok && cancel) await logCancel(env, i.task);
  if (r.ok && i.status === "blocked") await tellOperator(env, run.task.id);
  if (r.ok && i.status === "done") await bookEffort(env);
  return r.ok ? marketingOk({ output: { state: r.state } })
    : refusal(r.code, r.message);
}

type Tx = Parameters<Parameters<MarketingStore["transaction"]>[1]>[0];
const GONE = "a cancelled task is not reopened: ask for a new task";

async function setOwn(env: MarketingToolEnv, tx: Tx,
  i: MarketingTaskUpdateInput) {
  const { run } = env;
  const t = await tx.get(run.client, "task", run.task.id);
  if (!t.ok || t.record.agent !== run.agent) {
    return marketingRefuse("no-such-document", "no such task");
  }
  if (t.record.state === "cancelled") {
    return marketingRefuse("already-decided", GONE);
  }
  let state: MarketingTask["state"] =
    STATE[i.status as keyof typeof STATE];
  let next = t.record;
  if (state === "waiting-for-person") {
    const now = await env.ports.clock.now();
    if (!now.ok) return marketingRefuse("store-failed", "no clock");
    const b = await marketingAskBlocked(tx, t.record, i.note ?? "",
      now.instant);
    if (!b.ok) return b;
    const said = (b as unknown as { goesOn: string | false }).goesOn;
    if (said) {
      const todo = `${t.record.todo} ${said}`;
      next = todo.length > 2000 ? next : { ...next, todo };
      state = "queued";
    }
  }
  const w = await tx.replace(run.client, "task", { ...next, state },
    t.version);
  return w.ok ? marketingOk({ state })
    : marketingRefuse("store-failed", w.message);
}

async function cancelTask(env: MarketingToolEnv, tx: Tx,
  i: MarketingTaskUpdateInput) {
  const { run } = env;
  const t = await tx.get(run.client, "task", i.task);
  if (!t.ok) return marketingRefuse("no-such-document", "no such task");
  const s = t.record;
  const why = s.state === "cancelled" ? GONE : s.state === "done"
    ? "a task that is done is not cancelled"
    : s.artifact === "consult" ? "a consult task is answered, not "
      + "cancelled" : null;
  if (why !== null) return marketingRefuse("already-decided", why);
  const { blockedReason: _r, blockedAt: _a, ...rest } = s;
  const note = i.note ?? "";
  const w = await tx.replace(run.client, "task",
    { ...rest, state: "cancelled", blockedNote: note }, t.version);
  if (!w.ok) return marketingRefuse("store-failed", w.message);
  const now = await env.ports.clock.now();
  if (!now.ok) return marketingRefuse("store-failed", "no clock");
  const bad = await marketingTalkCancelled(tx, s, run.agent, note,
    now.instant) ?? await marketingTalksLeftBy(tx, s,
    { now: now.instant, period: env.run.task.period });
  return bad ?? marketingOk({ state: "cancelled" });
}

/** The cancelling is in the audit trail, as a move of the task. */
async function logCancel(env: MarketingToolEnv, task: string) {
  await marketingAuditNow(env.ports, env.run.client,
    { kind: "agent", agent: env.run.agent }, "move",
    [task, env.run.task.id], `cancel-${task}`);
}

/** The effort row of the task just done; the host's, never an agent's. */
async function bookEffort(env: MarketingToolEnv) {
  const { run, ports } = env;
  const t = await ports.store.get(run.client, "task", run.task.id);
  if (t.ok && t.record.state === "done") {
    await marketingEffortBook(env, t.record);
  }
}

async function tellOperator(env: MarketingToolEnv, ref: string) {
  await env.ports.notify.put(env.run.client, { to: { kind: "operator" },
    kind: "operator-advice", refersTo: [ref],
    idempotencyKey: `blocked-${ref}` });
}

// engine: missing. Which agent a reason goes to, and which kind of
// person, is the protocol's; no engine function says.
async function toAgent(env: MarketingToolEnv, i: MarketingEscalateInput,
  key: string) {
  const { run, ports } = env;
  const now = await ports.clock.now();
  if (i.to === "person" || !now.ok) {
    return marketingToolNo("store-failed", "no clock");
  }
  const said = [{ by: run.agent, words: i.summary },
    ...await marketingOtherSides(ports.store, run.client, run.task.id,
      i.ref)];
  const todo = marketingHandUpTodo({ said, talk: key,
    happened: `Reason: ${i.reason}.`,
    piece: marketingPiece(env.run.task, i.ref),
    way: `Answer with a \`consult_answer\` (consult "${key}"), then `
      + "close this task with `task_update`." });
  const talk = marketingTalkOpen({ id: key, client: run.client,
    channel: "escalation", opener: run.agent, to: i.to,
    // someone takes the word, and the whole matter goes up with it
    event: "answerer",
    question: `Escalated: ${i.reason}. ${i.summary}`, askerTask: run.task.id,
    consultTask: key, jobNumber: run.task.jobNumber }, now.instant);
  const r = await ports.store.transaction(run.client, async (tx) => {
    const job = run.task.jobNumber;
    const w = await tx.create(run.client, "task", { id: key,
      ...(job === undefined ? {} : { jobNumber: job }),
      client: run.client, agent: i.to as never, artifact: "escalation",
      todo, step: "start", version: 1, key: key.slice(0, 36),
      builtFrom: i.ref ? [i.ref] : [], period: run.task.period,
      state: "queued", createdAt: now.instant });
    if (!w.ok && w.code !== "exists") {
      return marketingRefuse("store-failed", w.message);
    }
    const made = await tx.create(run.client, "consult",
      i.ref ? { ...talk, ref: i.ref } : talk);
    return made.ok || made.code === "exists"
      ? marketingOk({ replay: !w.ok })
      : marketingRefuse("store-failed", made.message);
  });
  return r.ok ? marketingOk({ output: { to: i.to, task: key, talk: key,
    replay: r.replay } }) : marketingToolNo("store-failed", r.message);
}

const SIGNED = ["signed-off", "released"];
const SOURCE_WORDS = /source|reading|figure|post|connected|not read|leader/i;

/** A missing source is a state, not a fault: where a platform of the
 * client has no source that can read it now, an input said to be
 * missing for want of one is refused with what to do instead. */
async function lacksSource(env: MarketingToolEnv,
  i: MarketingEscalateInput): Promise<boolean> {
  if (i.reason !== "missing-input" || !SOURCE_WORDS.test(i.summary)) {
    return false;
  }
  const ps = await marketingPlatformsOf(env, env.ports.store);
  const can = await Promise.all(ps.map((p) =>
    env.ports.publicFigures.can(env.run.client, p as never)));
  return can.some((c) => !c);
}

/** The field of the signed brief's questions that the summary names as
 * missing, or null: a field already asked of the client is no reason
 * to escalate. The summary names a field by its path or its last word. */
async function askedField(env: MarketingToolEnv, i: MarketingEscalateInput):
  Promise<string | null> {
  return i.reason !== "missing-input" ? null
    : marketingBriefFieldIn(env, i.summary);
}

/** The field of the signed brief's questions that `said` names, or
 * null: `escalate` and `consult` both refuse what is already asked. */
export async function marketingBriefFieldIn(env: MarketingToolEnv,
  said: string): Promise<string | null> {
  const { run, ports } = env;
  const l = await marketingKeptAll(ports.store, run.client, "document",
    (d) => d.envelope.artifact === "client-brief"
    && SIGNED.includes(d.envelope.status));
  // what the brief already asks is not known: nothing is raised
  if (l.is === "unread") throw new Error(l.why);
  const top = l.records.map((r) => r.record).sort((a, b) =>
    b.envelope.version - a.envelope.version)[0];
  if (top === undefined) return null;
  const low = said.toLowerCase();
  const hit = marketingBriefAsks(top.body).find((a) => {
    const last = a.field.split(".").filter((x) => !/^\d+$/.test(x))
      .at(-1) ?? a.field;
    return low.includes(a.field.toLowerCase())
      || low.includes(last.toLowerCase());
  });
  return hit?.field ?? null;
}

/** The id the matter is under now: the first of its line whose talk has
 * not ended. An ended talk is kept, never taken for a new escalation. */
async function matterKey(env: MarketingToolEnv, matter: string[]) {
  const { run, ports } = env;
  for (let n = 1; ; n += 1) {
    const key = marketingKeyedId("escalation", run.client, ...matter,
      ...(n === 1 ? [] : [String(n)]));
    const t = await ports.store.get(run.client, "consult", key);
    if (!t.ok || t.record.state !== "confirmed"
      || marketingTalkDue(t.record)) return key;
  }
}

/** `escalate`: a task to an agent, or an inbox item to a person; never
 * both, and never for another client. */
export async function marketingToolEscalate(env: MarketingToolEnv,
  i: MarketingEscalateInput): Promise<MarketingToolAnswer> {
  if (i.client !== env.run.client) {
    return marketingToolNo("other-client", "not the task's client");
  }
  if (i.to === env.run.agent) {
    return marketingToolNo("bad-input", "you cannot escalate to yourself");
  }
  if (marketingOnlyPointer(i.summary)) {
    return marketingToolNo("bad-input", "say what happened, on which piece "
      + "and what you ask: a pointer to a document alone is not a matter");
  }
  const asked = await askedField(env, i);
  if (asked !== null) {
    return marketingToolNo("not-ready", `${asked} is already asked of the `
      + "client in the signed brief's questions: a missing answer is a "
      + 'state, not a fault. Write "not known" with who is asked, and go '
      + "on with the rest of your document");
  }
  if (await lacksSource(env, i)) {
    return marketingToolNo("not-ready", "a source that is not connected "
      + "is a state, not a fault. Write from what you observed (site_look "
      + 'on the leader\'s own pages), say "among what we could see" and '
      + '"figures not read: no source connected", add the open item, and '
      + "go on with the document");
  }
  const key = await matterKey(env, [env.run.task.id, String(i.to), i.reason,
    i.ref ? `${i.ref.artifact}/${i.ref.version}` : "-"]);
  // a missing fact is our team's, whoever it was sent to: no agent may
  // carry it on to the client (5dq)
  return i.to === "person" || i.reason === "missing-input"
    ? marketingAskPerson(env, i)
    : toAgent(env, i, key);
}

/** `platform_read`: one read-only question to a linked platform, for the
 * task's client; the data comes in parts where long. Changes nothing. */
export async function marketingToolPlatform(env: MarketingToolEnv,
  i: MarketingPlatformReadInput): Promise<MarketingToolAnswer> {
  const { run, ports } = env;
  if (i.client !== run.client) {
    return marketingToolNo("other-client", "not the task's client");
  }
  const { part = 1, ...asked } = i;
  const key = `platform:${JSON.stringify(asked)}`;
  const data = (k: MarketingPart) => marketingOk({ output: { asData: true,
    platform: i.platform, question: i.question, dataText: k.text,
    part: k.part, parts: k.parts } });
  if (part > 1) {
    const k = marketingNextPart(run, key, part);
    return k ? data(k) : marketingToolNo("bad-input", "there is no such "
      + "part: read part 1 first, which says how many there are");
  }
  const link = await ports.store.get(run.client, "connection", i.platform);
  if (!link.ok || link.record.state !== "linked") {
    return marketingToolNo("no-link", "the platform is not linked");
  }
  const r = await ports.connector.read(run.client, i);
  if (!r.ok) {
    return marketingToolNo(r.code === "rate-limited" ? "over-quota"
      : "store-failed", r.message);
  }
  return data(marketingFirstPart(run, key,
    JSON.stringify(r.answer.data) ?? "null", env.opts.readBytes ?? 8000));
}
