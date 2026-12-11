// `consult` and `consult_answer`: a quick question to a named
// colleague in the middle of a task, and the colleague's short answer.
// The asking task waits, blocked, and is queued again with the answer.
import {
  MARKETING_CONSULT_LIMITS, MarketingAgentId, MarketingArtifactId,
  type MarketingConsult, type MarketingConsultAnswerInput,
  type MarketingConsultInput, type MarketingRef, type MarketingTask,
} from "@payroll/contract";
import { marketingOk, marketingRefuse, type MarketingStore } from "../ports";
import { refusal } from "./toolhost-refusal";
import { marketingAuditNow, marketingKeyedId } from "./common";
import { marketingEffortBook } from "./effort";
import { marketingBriefFieldIn } from "./toolhost-misc";
import {
  marketingConsultTodo, marketingResumedTodo, marketingTaskId,
} from "./orchestrator-todo";
import {
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";

const L = MARKETING_CONSULT_LIMITS;
type Tx = Parameters<Parameters<MarketingStore["transaction"]>[1]>[0];

const no = (message: string) => marketingToolNo("consult-refused", message);
const stop = (message: string) => marketingRefuse("consult-refused", message);
type Step = Promise<ReturnType<typeof marketingOk<object>>
  | ReturnType<typeof marketingRefuse<string>>>;

/** Why a consult is refused before anything is read, or null. */
function refusedAtOnce(env: MarketingToolEnv, i: MarketingConsultInput):
  string | null {
  if (i.to === "person") {
    return "people are reached by `escalate`, not by `consult`";
  }
  if (!MarketingAgentId.safeParse(i.to).success) {
    return "no such agent: name one of the agents by its id";
  }
  if (i.to === env.run.agent) return "you cannot consult yourself";
  if (env.run.task.artifact === "consult") {
    return "a consult task answers; it does not ask another colleague "
      + "(one level only)";
  }
  return null;
}

/** The consult's id, and the id of the task it makes for the colleague:
 * the same step, the same id. */
const idOf = (client: string, asker: string, n: number) =>
  marketingKeyedId("consult", client, asker, String(n));
/** The reference as text, and as a document reference where it is one. */
function refOf(r: MarketingConsultInput["ref"]):
  { jobRef?: string; ref?: MarketingRef } {
  if (r === undefined) return {};
  if (typeof r !== "string") {
    return { jobRef: `${r.artifact}@${r.version}`, ref: r };
  }
  const [a, v] = r.split("@");
  const art = MarketingArtifactId.safeParse(a);
  return art.success && v !== undefined
    ? { jobRef: r, ref: { artifact: art.data, version: Number(v) } }
    : { jobRef: r };
}

const taskIdOf = (client: string, id: string) => marketingTaskId(client,
  { kind: "start", artifact: "consult" as never, version: 1, key: id,
    by: "client" });

async function open(tx: Tx, env: MarketingToolEnv, i: MarketingConsultInput,
  now: string): Step {
  const { run } = env;
  const mine = await tx.list(run.client, "consult",
    (c) => c.askerTask === run.task.id);
  const t = await tx.get(run.client, "task", run.task.id);
  if (!mine.ok || !t.ok) return marketingRefuse("store-failed", "no task");
  if (mine.records.some((c) => c.record.state === "open")) {
    return stop("you have a consult open on this task: wait for its "
      + "answer");
  }
  if (mine.records.length >= L.perTask) {
    return stop(`at most ${L.perTask} consults on one task`);
  }
  const n = mine.records.length + 1;
  const id = idOf(run.client, run.task.id, n);
  const made = await make(tx, env, i, id, n, now);
  if (made !== null) return made;
  const { blockedReason: _r, blockedAt: _a, blockedNote: _n, ...rest }
    = t.record;
  const w = await tx.replace(run.client, "task", { ...rest, state:
    "blocked", blockedReason: "consult", blockedAt: now,
  blockedNote: `waiting for consult ${id}` }, t.version);
  return w.ok ? marketingOk({ consult: id, to: i.to, n,
    task: taskIdOf(run.client, id) })
    : marketingRefuse("store-failed", w.message);
}

async function make(tx: Tx, env: MarketingToolEnv, i: MarketingConsultInput,
  id: string, n: number, now: string):
  Promise<ReturnType<typeof marketingRefuse<string>> | null> {
  const { run } = env;
  const to = i.to as MarketingTask["agent"];
  const { jobRef, ref } = refOf(i.ref);
  const rec: MarketingConsult = { id, client: run.client, asker: run.agent,
    to, askerTask: run.task.id, consultTask: taskIdOf(run.client, id), n,
    question: i.question, ...(i.options ? { options: i.options } : {}),
    ...(ref ? { ref } : {}), ...(jobRef ? { jobRef } : {}),
    state: "open", askedAt: now };
  const task: MarketingTask = { id: rec.consultTask, client: run.client,
    agent: to, artifact: "consult", step: "start", version: 1, key: id,
    todo: marketingConsultTodo(run.agent, id, i.question, i.options),
    builtFrom: ref ? [ref] : [], period: run.task.period,
    state: "queued", createdAt: now };
  const a = await tx.create(run.client, "consult", rec);
  const b = a.ok ? await tx.create(run.client, "task", task) : a;
  return b.ok ? null : marketingRefuse("store-failed", b.message);
}

/** `consult`: one short question to one named colleague. */
export async function marketingToolConsult(env: MarketingToolEnv,
  i: MarketingConsultInput): Promise<MarketingToolAnswer> {
  const { run, ports } = env;
  if (i.client !== run.client) {
    return marketingToolNo("other-client", "not the task's client");
  }
  const early = refusedAtOnce(env, i);
  if (early !== null) return no(early);
  const asked = await marketingBriefFieldIn(env,
    [i.question, ...(i.options ?? [])].join(" "));
  if (asked !== null) {
    return marketingToolNo("not-ready", `${asked} is already asked of the `
      + "client in the signed brief's questions: a missing answer is a "
      + 'state, not a fault. Write "not known" with who is asked, and '
      + "go on");
  }
  const now = await ports.clock.now();
  if (!now.ok) return marketingToolNo("store-failed", "no clock");
  const r = await ports.store.transaction(run.client,
    (tx) => open(tx, env, i, now.instant));
  if (!r.ok) return refusal(r.code, r.message);
  await logMove(env, (r as unknown as { consult: string }).consult,
    run.agent);
  return marketingOk({ output: r });
}

/** The consult and its answer are in the audit trail, as moves of the
 * two tasks: the task log reads them there. */
async function logMove(env: MarketingToolEnv, id: string,
  agent: MarketingTask["agent"]): Promise<void> {
  await marketingAuditNow(env.ports, env.run.client,
    { kind: "agent", agent }, "move",
    [id, env.run.task.id], `consult-${id}-${env.run.task.id}`);
}

async function close(tx: Tx, env: MarketingToolEnv,
  i: MarketingConsultAnswerInput, now: string): Step {
  const { run } = env;
  const c = await tx.get(run.client, "consult", i.consult);
  if (!c.ok) return marketingRefuse("no-such-document", "no such consult");
  const r = c.record;
  if (r.to !== run.agent || r.consultTask !== run.task.id) {
    return marketingRefuse("not-your-task", "not the colleague asked");
  }
  if (r.state === "answered") {
    return marketingRefuse("already-decided", "already answered");
  }
  if (i.choice !== undefined && (r.options?.length ?? 0) <= i.choice) {
    return marketingRefuse("bad-input", "choice is not one of the options");
  }
  const w = await tx.replace(run.client, "consult", { ...r, state:
    "answered", answer: i.answer, answeredAt: now,
  ...(i.choice === undefined ? {} : { choice: i.choice }) }, c.version);
  if (!w.ok) return marketingRefuse("store-failed", w.message);
  return resume(tx, env, r, i);
}

async function resume(tx: Tx, env: MarketingToolEnv, r: MarketingConsult,
  i: MarketingConsultAnswerInput): Step {
  const { run } = env;
  const mine = await tx.get(run.client, "task", run.task.id);
  const asker = await tx.get(run.client, "task", r.askerTask);
  if (!mine.ok) return marketingRefuse("store-failed", "no task");
  const m = await tx.replace(run.client, "task",
    { ...mine.record, state: "done" }, mine.version);
  if (!m.ok) return marketingRefuse("store-failed", m.message);
  if (asker.ok && asker.record.state === "blocked"
    && asker.record.blockedReason === "consult") {
    const { blockedReason: _r, blockedAt: _a, blockedNote: _n, ...rest }
      = asker.record;
    const pick = i.choice === undefined ? undefined : r.options?.[i.choice];
    const q = await tx.replace(run.client, "task", { ...rest, state:
      "queued", todo: marketingResumedTodo(rest.todo, r.to, r.question,
        i.answer, pick) }, asker.version);
    if (!q.ok) return marketingRefuse("store-failed", q.message);
  }
  return marketingOk({ consult: r.id, answered: true, asker: r.asker });
}

/** `consult_answer`: only the colleague asked, on the consult's task. */
export async function marketingToolConsultAnswer(env: MarketingToolEnv,
  i: MarketingConsultAnswerInput): Promise<MarketingToolAnswer> {
  const { run, ports } = env;
  if (i.client !== run.client) {
    return marketingToolNo("other-client", "not the task's client");
  }
  const now = await ports.clock.now();
  if (!now.ok) return marketingToolNo("store-failed", "no clock");
  const r = await ports.store.transaction(run.client,
    (tx) => close(tx, env, i, now.instant));
  if (!r.ok) return refusal(r.code, r.message);
  await logMove(env, i.consult, run.agent);
  const t = await ports.store.get(run.client, "task", run.task.id);
  if (t.ok) await marketingEffortBook(env, t.record);
  return marketingOk({ output: r });
}
