// `consult`, `consult_answer` and `talk_close`: the one open door of all
// talk between agents. Any agent asks any other, or several in one talk,
// in the middle of its work; the asking task waits, blocked, and is
// queued again with the answers. Whoever opened the talk ends it.
import {
  MarketingAgentId, MarketingArtifactId, type MarketingConsult,
  type MarketingConsultAnswerInput, type MarketingConsultInput,
  type MarketingRef, type MarketingTalkCloseInput, type MarketingTask,
} from "@payroll/contract";
import {
  marketingTalkAgain, marketingTalkAnswer, marketingTalkConfirm,
  marketingTalkFiled, marketingTalkOpen,
  marketingTalkRead,
  marketingTalkRefused, marketingTalkRule,
  marketingTalkTakeBack, marketingTalkTakeBackOwed,
  marketingTalkRuled, marketingTalkWaits,
  type MarketingTalk, type MarketingTalkMove,
} from "@payroll/engine/marketing";
import { marketingOk, marketingRefuse, type MarketingStore } from "../ports";
import {
  marketingActDue, marketingActHeld,
} from "./talks-acted";
import { marketingLessonConfirmed } from "./lesson-talks";
import { marketingHeldTalkJoined } from "./talks-join";
import {
  marketingSupportDoor, MARKETING_SUPPORT_FORM,
} from "./support-words";
import { marketingMeetingRefiled } from "./talks-meeting-again";
import { refusal } from "./toolhost-refusal";
import {
  marketingToolLacks, marketingToolSentBack, type MarketingLack,
} from "./talk-points-tool";
import { marketingAuditNow, marketingKeyedId } from "./common";
import { marketingEffortBook } from "./effort";
import { marketingConsultTodo, marketingTaskId } from "./orchestrator-todo";
import { marketingTalkFollow } from "./talks";
import { marketingMeetingSettle } from "./talks-c";
import { marketingTalkShowMany } from "./toolhost-talk-view";
import {
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";

type Tx = Parameters<Parameters<MarketingStore["transaction"]>[1]>[0];
type Failed = ReturnType<typeof marketingRefuse<string>>;
type Step = Promise<ReturnType<typeof marketingOk<object>> | Failed>;

const no = (message: string) => marketingToolNo("consult-refused", message);

/** Why a consult is refused before anything is read, or null: oneself,
 * a person or a name that is no agent. Nothing else decides who may
 * talk to whom, or about what. */
function refusedAtOnce(env: MarketingToolEnv, to: readonly string[]):
  string | null {
  for (const who of to) {
    if (who === "person") {
      return "people are reached by `escalate`, not by `consult`";
    }
    if (!MarketingAgentId.safeParse(who).success) {
      return `no such agent "${who}": name agents by their ids`;
    }
    if (who === env.run.agent) return "you cannot consult yourself";
  }
  return null;
}

/** The id of one colleague's part of a talk: the same step, the same
 * id. */
const idOf = (client: string, asker: string, n: number) =>
  marketingKeyedId("consult", client, asker, String(n));

/** One reference as text, and as a document reference where it is one. */
function refOf(r: string | MarketingRef):
  { jobRef: string; ref?: MarketingRef } {
  if (typeof r !== "string") {
    return { jobRef: `${r.artifact}@${r.version}`, ref: r };
  }
  const [a, v] = r.split("@");
  const art = MarketingArtifactId.safeParse(a);
  return art.success && v !== undefined
    ? { jobRef: r, ref: { artifact: art.data, version: Number(v) } }
    : { jobRef: r };
}

/** The documents a talk names, and the job it is booked under. */
function refsOf(r: MarketingConsultInput["ref"]) {
  if (r === undefined) return {};
  const all = (Array.isArray(r) ? r : [r]).map(refOf);
  const refs = all.flatMap((x) => (x.ref ? [x.ref] : []));
  return { jobRef: all[0]!.jobRef,
    ...(refs[0] ? { ref: refs[0] } : {}),
    ...(refs.length > 1 ? { refs } : {}) };
}

const taskIdOf = (client: string, id: string) => marketingTaskId(client,
  { kind: "start", artifact: "consult" as never, version: 1, key: id,
    by: "client" });

/** What a new talk takes from the talk its task serves, if it does:
 * the matter it grew out of and the order. */
async function lineage(tx: Tx, task: MarketingTask) {
  const id = task.artifact === "consult" ? task.key
    : task.artifact === "escalation" ? task.id : undefined;
  const p = id === undefined ? null
    : await tx.get(task.client, "consult", id);
  const from = p?.ok ? p.record : undefined;
  return { matter: from?.matter ?? from?.askerTask ?? task.id,
    jobNumber: task.jobNumber ?? from?.jobNumber };
}

type Part = { to: MarketingTask["agent"]; id: string; n: number;
  group?: string; matter: string; jobNumber: string | undefined };

/** One colleague's part: its record and the task it is asked in. */
async function make(tx: Tx, env: MarketingToolEnv, i: MarketingConsultInput,
  p: Part, now: string): Promise<Failed | null> {
  const { run } = env;
  const rec: MarketingConsult = { ...marketingTalkOpen({ id: p.id,
    client: run.client, channel: "consult", opener: run.agent, to: p.to,
    question: i.question, askerTask: run.task.id,
    consultTask: taskIdOf(run.client, p.id), n: p.n,
    jobNumber: p.jobNumber }, now),
  matter: p.matter, ...(p.group ? { group: p.group } : {}),
  ...(i.options ? { options: i.options } : {}), ...refsOf(i.ref) };
  const task: MarketingTask = { id: rec.consultTask, client: run.client,
    agent: p.to, artifact: "consult", step: "start", version: 1, key: p.id,
    todo: marketingConsultTodo(run.agent, p.id, i.question, i.options),
    builtFrom: rec.refs ?? (rec.ref ? [rec.ref] : []),
    period: run.task.period, state: "queued", createdAt: now,
    ...(p.jobNumber === undefined ? {} : { jobNumber: p.jobNumber }) };
  if (i.points) rec.turns = rec.turns.map((t) => ({ ...t, points: i.points! }));
  const a = await tx.create(run.client, "consult", rec);
  const b = a.ok ? await tx.create(run.client, "task", task) : a;
  return b.ok ? null : marketingRefuse("store-failed", b.message);
}

/** The next numbers free for this task's talks: several may be open at
 * once, and there is no most. */
async function numbers(tx: Tx, env: MarketingToolEnv, many: number):
  Promise<number[]> {
  const { run } = env;
  const out: number[] = [];
  for (let n = 1; out.length < many; n += 1) {
    const had = await tx.get(run.client, "consult",
      idOf(run.client, run.task.id, n));
    if (!had.ok) out.push(n);
  }
  return out;
}

async function open(tx: Tx, env: MarketingToolEnv, i: MarketingConsultInput,
  to: readonly string[], now: string): Step {
  const { run } = env;
  const t = await tx.get(run.client, "task", run.task.id);
  if (!t.ok) return marketingRefuse("store-failed", "no task");
  if (t.record.state === "cancelled") {
    return marketingRefuse("already-decided", "a cancelled task opens "
      + "no talk");
  }
  const from = await lineage(tx, run.task);
  const ns = await numbers(tx, env, to.length);
  const ids = ns.map((n) => idOf(run.client, run.task.id, n));
  for (const [k, who] of to.entries()) {
    const bad = await make(tx, env, i, { to: who as never, id: ids[k]!,
      n: ns[k]!, ...(to.length > 1 ? { group: ids[0]! } : {}), ...from }, now);
    if (bad !== null) return bad;
  }
  const { blockedReason: _r, blockedAt: _a, blockedNote: _n, ...rest }
    = t.record;
  const w = await tx.replace(run.client, "task", { ...rest, state:
    "blocked", blockedReason: "consult", blockedAt: now,
  blockedNote: `waiting for consult ${ids[0]}` }, t.version);
  return w.ok ? marketingOk({ consult: ids[0]!, consults: ids, to: i.to,
    n: ns[0]!, task: taskIdOf(run.client, ids[0]!) })
    : marketingRefuse("store-failed", w.message);
}

/** `consult`: an open question to one colleague, or several. */
export async function marketingToolConsult(env: MarketingToolEnv,
  i: MarketingConsultInput): Promise<MarketingToolAnswer> {
  const { run, ports } = env;
  if (i.client !== run.client) {
    return marketingToolNo("other-client", "not the task's client");
  }
  const to = [...new Set(Array.isArray(i.to) ? i.to : [i.to])];
  const early = refusedAtOnce(env, to);
  if (early !== null) return no(early);
  const lack = marketingToolLacks("opening", {}, i.points);
  if (lack !== null) return marketingToolSentBack(env, lack);
  const held = to.length === 1
    ? await marketingHeldTalkJoined(ports.store, run.task, to[0]!) : null;
  if (held !== null) {
    return marketingOk({ output: { consult: held, consults: [held],
      to: i.to, joined: true, notice: "This matter is already open with "
        + "them; answer its alarm and they are asked again." } });
  }
  const now = await ports.clock.now();
  if (!now.ok) return marketingToolNo("store-failed", "no clock");
  const r = await ports.store.transaction(run.client,
    (tx) => open(tx, env, i, to, now.instant));
  if (!r.ok) return refusal(r.code, r.message);
  const id = (r as unknown as { consult: string }).consult;
  await logMove(env, id, run.agent);
  await marketingTalkShowMany(env, id);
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

type Rule = (t: MarketingTalk) => MarketingTalkMove;
type Points = MarketingTalk["turns"][number]["points"];

/** A talk's own task is closed by this move, unless another talk on
 * it still waits for its agent (`marketingTalkFollow` looks). */
const madeFor = (task: MarketingTask, ids: readonly string[]) =>
  task.artifact === "consult"
  || (task.artifact === "escalation" && ids.includes(task.id));

/** One move on one record: apply the rule, make the next tasks. */
async function apply(tx: Tx, env: MarketingToolEnv, id: string, now: string,
  ids: readonly string[], rule: Rule, points: Points,
  more: Partial<MarketingTalk> = {}): Step {
  const { run } = env;
  const c = await tx.get(run.client, "consult", id);
  if (!c.ok) return marketingRefuse("no-such-document", "no such talk");
  const r = c.record;
  // a receiver confirms a hand-over from whichever task of its own
  const handed = r.channel === "hand-over" && r.asker === run.agent;
  // tasks running side by side may each be handed the same version;
  // a new version filed after a ruling still waits for the yes
  if (handed && r.state === "confirmed" && !marketingTalkFiled(r)) {
    return marketingOk({ talk: r.id, state: r.state, asker: r.asker });
  }
  const m = rule(r);
  if (!m.ok) return marketingRefuse("already-decided", `${m.why} (already)`);
  // asked back: the receiver's task it asked from waits for the answer
  const turns = m.talk.turns.map((x, k) => points && k >= r.turns.length
    && x.by === run.agent && x.kind !== "event" ? { ...x, points } : x);
  const next = { ...m.talk, turns, ...more,
    ...(handed && m.talk.state === "open"
    ? { askerTask: run.task.id } : {}) };
  const bad = await marketingTalkFollow(tx, next, c.version, { now,
    period: run.task.period,
    ...(madeFor(run.task, ids) ? { moved: run.task.id } : {}) });
  const settled = bad === null && next.channel === "meeting-decisions"
    && next.state === "confirmed"
    ? await marketingMeetingSettle(tx, next, now) : null;
  return bad ?? settled ?? marketingOk({ talk: next.id, state: next.state,
    asker: next.asker });
}

/** Every colleague's part of the talk `r` belongs to. */
async function partsOf(tx: Tx, r: MarketingTalk): Promise<MarketingTalk[]> {
  if (r.group === undefined) return [r];
  const l = await tx.list(r.client, "consult", (c) => c.group === r.group);
  return l.ok ? l.records.map((x) => x.record).sort((a, b) => a.n - b.n) : [r];
}

const notYours = () => marketingRefuse("not-your-task",
  "not a talk of yours on this task");

/** Whether this task is where `run`'s agent moves this talk. */
const here = (env: MarketingToolEnv, r: MarketingTalk) =>
  r.asker === env.run.agent
    ? r.channel === "hand-over" || r.askerTask === env.run.task.id
    : (r.to === env.run.agent || r.ruler === env.run.agent)
      && r.consultTask === env.run.task.id;

async function moved(env: MarketingToolEnv, id: string,
  change: (tx: Tx, now: string) => Step): Promise<MarketingToolAnswer> {
  const { run, ports } = env;
  const now = await ports.clock.now();
  if (!now.ok) return marketingToolNo("store-failed", "no clock");
  const r = await ports.store.transaction(run.client,
    (tx) => change(tx, now.instant));
  if (!r.ok) return refusal(r.code, r.message);
  await logMove(env, id, run.agent);
  const told = await ports.store.get(run.client, "consult", id);
  if (told.ok && told.record.channel === "lesson"
    && told.record.state === "confirmed" && told.record.stands !== false) {
    marketingLessonConfirmed(env, id);
  }
  await marketingTalkShowMany(env, id);
  const t = await ports.store.get(run.client, "task", run.task.id);
  if (t.ok) await marketingEffortBook(env, t.record);
  return marketingOk({ output: r });
}

/** `consult_answer`: the colleague asked (or the ruler), on the talk's
 * task. It is never held by talks the answerer itself has open. */
export async function marketingToolConsultAnswer(env: MarketingToolEnv,
  i: MarketingConsultAnswerInput): Promise<MarketingToolAnswer> {
  const { run } = env;
  if (i.client !== run.client) {
    return marketingToolNo("other-client", "not the task's client");
  }
  let unacted: MarketingTalk | undefined;
  let lack: MarketingLack | null = null;
  const answer = await moved(env, i.consult, async (tx, now) => {
    const got = await tx.get(run.client, "consult", i.consult);
    if (!got.ok) return marketingRefuse("no-such-document", "no such talk");
    if (!here(env, got.record)) return notYours();
    if (i.choice !== undefined
      && (got.record.options?.length ?? 0) <= i.choice) {
      return marketingRefuse("bad-input", "choice is not one of the options");
    }
    const due = marketingActDue(got.record, run.agent);
    const back = got.record.ruler === run.agent
      && marketingTalkTakeBackOwed(got.record);
    const rules = !due && got.record.ruler === run.agent && !back;
    // the take-back has its own field: a "stands" is never read as one
    if (back ? i.takeBack === undefined || i.stands !== undefined
      : i.takeBack !== undefined) {
      return marketingRefuse("bad-input", back
        ? 'answer the take-back: {"consult", "answer", "takeBack": true '
          + "or false}" : "no take-back is asked of you here");
    }
    if (rules && i.stands === undefined) {
      return marketingRefuse("bad-input", "a ruling says whether the work "
        + 'stands: {"consult", "answer", "stands": true or false}');
    }
    if (!rules && i.stands !== undefined) {
      return marketingRefuse("bad-input", "only a manager's ruling says "
        + "whether the work stands");
    }
    // an action done again has no document: the report is read
    if (due && got.record.channel === "meeting-action") {
      return marketingMeetingRefiled(tx, { client: run.client,
        period: run.task.period }, i.consult, i.answer, now);
    }
    // words are never the act: the new version is
    if (due) {
      unacted = got.record;
      const act = got.record.channel === "meeting-decisions"
        ? "put the decisions again with `meeting_close`"
        : "file its new version with `artifact_submit`";
      return marketingRefuse("already-decided", "the work does not stand: "
        + `${act}; words change nothing and the order stays held`);
    }
    const said = rules || back ? i.answer
      : marketingSupportDoor(got.record, i.answer);
    if (said === null) {
      return marketingRefuse("bad-input", MARKETING_SUPPORT_FORM);
    }
    lack = marketingToolLacks(back ? "takeback" : rules ? "ruling"
      : "answering", { takeBack: i.takeBack, stands: i.stands }, i.points);
    if (lack !== null) {
      lack = { ...lack, reply: i.answer };
      return marketingRefuse("bad-input", "points missing");
    }
    return apply(tx, env, i.consult, now, [i.consult], (t) => back
        ? marketingTalkTakeBack(t, run.agent,
          { takeBack: i.takeBack!, words: i.answer }, now)
        : rules
        ? marketingTalkRule(t, run.agent, i.answer, now, i.stands)
        : marketingTalkAnswer(t, run.agent, said, now), i.points,
    i.choice === undefined ? {} : { choice: i.choice });
  });
  if (lack !== null) return marketingToolSentBack(env, lack, i.consult);
  // refused as no act: told outside the move that was not stored
  if (unacted !== undefined) {
    const at = await env.ports.clock.now();
    if (at.ok) await marketingActHeld(env.ports.store, unacted, at.instant);
  }
  return answer;
}

/** The opener ends a talk of several once, with every answer in. */
async function closeAll(tx: Tx, env: MarketingToolEnv,
  parts: readonly MarketingTalk[], now: string, rule: Rule,
  points: Points): Step {
  const { run } = env;
  if (!parts.some((p) => p.askerTask === run.task.id)) return notYours();
  const late = parts.filter((p) => p.state !== "confirmed"
    && !marketingTalkWaits(p).includes(run.agent));
  if (late.some((p) => p.state === "open")) {
    return marketingRefuse("already-decided", "still waiting for "
      + `${late.flatMap(marketingTalkWaits).join(", ")}: end the talk when `
      + "every answer is in");
  }
  const ids = parts.map((p) => p.id);
  let last: Awaited<Step> = marketingRefuse("already-decided",
    "nothing is answered to confirm (already)");
  for (const p of parts) {
    if (!marketingTalkWaits(p).includes(run.agent)) continue;
    last = await apply(tx, env, p.id, now, ids, rule, points);
    if (!last.ok) return last;
  }
  return last;
}

/** `talk_close`: settled, or asked again. */
export async function marketingToolTalkClose(env: MarketingToolEnv,
  i: MarketingTalkCloseInput): Promise<MarketingToolAnswer> {
  const { run } = env;
  if (i.client !== run.client) {
    return marketingToolNo("other-client", "not the task's client");
  }
  let lack: MarketingLack | null = null;
  const answer = await moved(env, i.talk, async (tx, now) => {
    const got = await tx.get(run.client, "consult", i.talk);
    if (!got.ok) return marketingRefuse("no-such-document", "no such talk");
    // a no to a ruling is filed and goes back to the manager who ruled
    const rule: Rule = (t) => marketingTalkFiled(t)
      ? marketingTalkRead(t, run.agent, i.settled, i.words, now)
      : i.settled
      ? marketingTalkConfirm(t, run.agent, i.words, now)
      : marketingTalkRuled(t)
        ? marketingTalkRefused(t, run.agent, i.words, now)
        : marketingTalkAgain(t, run.agent, i.words, now);
    // a reading of filed work passes or returns it; else it takes a
    // ruling or an answer, and a no to either is a question
    lack = marketingToolLacks(marketingTalkFiled(got.record) ? "read"
      : "reply", { settled: i.settled }, i.points);
    if (lack !== null) {
      lack = { ...lack, reply: i.words };
      return marketingRefuse("bad-input", "points missing");
    }
    const parts = await partsOf(tx, got.record);
    if (parts.length > 1 && got.record.asker === run.agent
      && !marketingTalkFiled(got.record)) {
      return closeAll(tx, env, parts, now, rule, i.points);
    }
    if (!here(env, got.record)) return notYours();
    return apply(tx, env, i.talk, now, [i.talk], rule, i.points);
  });
  return lack === null ? answer : marketingToolSentBack(env, lack, i.talk);
}
