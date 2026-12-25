// One step: its task, the budget rule, the run, the cost and the stop.
import type { MarketingAgentRun, MarketingTask } from "@payroll/contract";
import type { MarketingStep } from "@payroll/engine/marketing";
import { MARKETING_FREE_STEP_KINDS } from "@payroll/engine/marketing";
import { marketingVisualKindOf } from "@payroll/contract";
import { marketingKeyedId } from "./common";
import { marketingResumePaid, marketingStepGate } from "./pay-period";
import { marketingPieceIdFor, marketingPieceIdOf } from "./piece-id";
import type { MarketingView } from "./orchestrator-facts";
import type {
  MarketingOrchestratorDeps, MarketingOrchestratorPorts, MarketingWalk,
} from "./orchestrator";
import {
  marketingBackTodo, marketingJudgeLoop, type MarketingJudgeLoopResult,
} from "./judge-loop";
import { marketingLessonTodo } from "./orchestrator-lesson";
import { marketingTaskId } from "./orchestrator-todo";
import {
  marketingEnsureTask, marketingSetTask,
} from "./orchestrator-tasks";
import {
  marketingTalkDueAt, marketingTalksOwed, marketingTalkTask,
  marketingTalkTurns,
  marketingTellUnclosed, marketingUnclosedMark,
} from "./talks-unclosed";

type Ports = MarketingOrchestratorPorts;
type Deps = MarketingOrchestratorDeps;

async function tellOnce(p: Ports, client: string, ref: string, key: string) {
  await p.notify.put(client, { to: { kind: "operator" },
    kind: "operator-advice", refersTo: [ref],
    idempotencyKey: `${key}-${ref}` });
}

export { marketingPieceIdOf };

/** Whether the run the step asks for may be made. A step on a stored
 * piece is the piece's next declared step with no accepted job; it may
 * not be attempted, or a fact is unreadable, and the run is refused. */
async function budgetOk(p: Ports, d: Deps, client: string,
  s: MarketingStep): Promise<"free" | "paid" | "no"> {
  if (s.key === undefined) return "free";
  const id = await marketingPieceIdFor(p.store, client, s.key, s.artifact);
  const piece = await p.store.get(client, "piece", id);
  if (!piece.ok) return piece.code === "not-found" ? "free" : "no";
  const jobs = await p.store.list(client, "media-job",
    (j) => j.piece === id);
  if (!jobs.ok) return "no";
  // A render costs nothing and is no paid attempt: it is never the next step.
  const next = piece.record.steps.find((st) =>
    !MARKETING_FREE_STEP_KINDS.includes(st.kind as string)
    && !jobs.records.some((j) => j.record.stepId === st.id
      && j.record.state === "accepted"));
  if (next === undefined) return "free";
  const r = await d.meter.mayAttempt({ client, piece: id,
    step: next.id, callEstimate: Math.max(1, next.estimate) });
  return r.ok ? "paid" : "no";
}

/** The runs made for the tasks of a period: the bound counts these. */
export async function countRuns(p: Ports, client: string, period: string):
  Promise<number> {
  const t = await p.store.list(client, "task", (x) => x.period === period);
  const r = await p.store.list(client, "agent-run");
  if (!t.ok || !r.ok) return Number.MAX_SAFE_INTEGER;
  const ids = new Set(t.records.map((x) => x.record.id));
  return r.records.filter((x) => ids.has(x.record.task)).length;
}

async function failedRun(p: Ports, task: MarketingTask, why: string):
  Promise<void> {
  const now = await p.clock.now();
  const at = now.ok ? now.instant : "1970-01-01T00:00:00.000Z";
  const n = await p.store.list(task.client, "agent-run",
    (x) => x.task === task.id);
  const run: MarketingAgentRun = { id: marketingKeyedId("run", task.id,
    String(n.ok ? n.records.length : 0)), client: task.client,
  task: task.id, agent: task.agent, model: "none", state: "failed",
  usage: { inputTokens: 0, outputTokens: 0, cachedTokens: 0 },
  actualCost: 0, startedAt: at, endedAt: at,
  errorData: why.replace(/[^\x20-\x7e]/g, "?").slice(0, 400) || "failed" };
  await p.store.create(task.client, "agent-run", run);
}

/** A task that asked a colleague stays blocked on the consult: its run
 * ending does not close it; the answer queues it again. */
async function waitsForColleague(p: Ports, client: string, id: string) {
  const t = await p.store.get(client, "task", id);
  return t.ok && t.record.state === "blocked"
    && t.record.blockedReason === "consult";
}

/** The talk is still this seat's to move: queued again, or, its turns
 * used up, the seat above is called in. With nobody left to call, the
 * task waits for the time it comes back. */
async function askAgain(p: Ports, task: MarketingTask) {
  const set = (state: MarketingTask["state"],
    why?: Parameters<typeof marketingSetTask>[4]) =>
    marketingSetTask(p.store, task.client, task.id, state, why);
  if (!(await marketingTalkTurns(p.store, task)).spent) {
    await set("queued");
    return;
  }
  await marketingTellUnclosed(p, task.client, task.id);
  if ((await marketingTalksOwed(p.store, task)).length === 0) {
    // the carrier of the talk has nothing left to do
    if (marketingTalkTask(task)) await set("done");
    return;
  }
  const now = await p.clock.now();
  const at = now.ok ? now.instant : "1970-01-01T00:00:00.000Z";
  const due = await marketingTalkDueAt(p.store, task, at);
  await set("blocked", { reason: "no-progress", at,
    note: `a talk is still open; it comes back at ${due ?? at}` });
}

async function ask(p: Ports, tools: ReturnType<Deps["tools"]["forRun"]>,
  task: MarketingTask) {
  try {
    return await p.runner.run(task.client, { task, tools });
  } catch (e) {
    return { ok: false as const, message: `the runner threw: ${
      e instanceof Error ? e.message : "unknown"}` };
  }
}

type Asked = Awaited<ReturnType<typeof ask>>;

async function run(p: Ports, d: Deps, s: MarketingStep,
  task: MarketingTask): Promise<string> {
  const client = task.client;
  await marketingSetTask(p.store, client, task.id, "running");
  const live = { ...task, state: "running" as const };
  const tools = d.tools.forRun({ client, agent: task.agent, task: live,
    step: s });
  return finish(p, d, task, await ask(p, tools, live));
}

/** What a run came to, kept: the run, its cost, the task's state. A run
 * that is still going is left as it is. */
async function finish(p: Ports, d: Deps, task: MarketingTask,
  r: Asked): Promise<string> {
  const client = task.client;
  if (!r.ok && "code" in r && r.code === "pending") return "pending";
  if (!r.ok && "code" in r && r.code === "not-started") {
    // never began: no run is kept, so no retry is used up
    await marketingSetTask(p.store, client, task.id, "queued");
    return "not-started";
  }
  const waits = await waitsForColleague(p, client, task.id);
  const owed = waits ? []
    : (await marketingTalksOwed(p.store, task)).map((c) => c.id);
  const again = owed.length > 0 && marketingTalkTask(task);
  if (!r.ok) {
    await failedRun(p, task, owed.length > 0
      ? marketingUnclosedMark(owed, r.message) : r.message);
    if (again) await askAgain(p, task);
    else await marketingSetTask(p.store, client, task.id, "failed");
    await tellOnce(p, client, task.id, "failed");
    return "failed";
  }
  const kept = await p.store.create(client, "agent-run", owed.length > 0
    ? { ...r.run, errorData: marketingUnclosedMark(owed, r.run.errorData) }
    : r.run);
  if (!kept.ok) await tellOnce(p, client, r.run.id, "run-not-kept");
  if (r.run.actualCost > 0) {
    // the cost of a run is a cost entry linked to its task, agent and
    // document; one that cannot be kept is told to the operator
    const c = await d.meter.recordCost({ client, provider: "claude",
      cost: r.run.actualCost, source: { type: "run", id: r.run.id },
      task: task.id, agent: task.agent, artifact: task.artifact,
      version: task.version });
    if (!c.ok) await tellOnce(p, client, r.run.id, "cost-not-kept");
  }
  const state = r.run.state === "done" ? "done" : "failed";
  if (again) await askAgain(p, task);
  else if (!waits) await marketingSetTask(p.store, client, task.id, state);
  if (state === "failed") await tellOnce(p, client, task.id, "failed");
  return state;
}

/** Takes up the runs placed earlier and since ended: each task still
 * running whose run the runner has an end for is kept as a run that
 * was waited for would be. Returns how many were taken up. */
export async function marketingTakeUp(p: Ports, d: Deps, client: string,
  period: string): Promise<number> {
  if (p.runner.collect === undefined) return 0;
  const l = await p.store.list(client, "task",
    (x) => x.state === "running"
      && (x.period === period || x.artifact === "consult"));
  if (!l.ok) return 0;
  let n = 0;
  for (const t of l.records) {
    const r = await p.runner.collect(client, t.record).catch(() => undefined);
    if (r === undefined || (!r.ok && r.code === "pending")) continue;
    await finish(p, d, t.record, r);
    n += 1;
  }
  return n;
}

/** Waits for every one of the runs, then throws the first failure: a
 * walk never gives its lease back while a run of its batch goes on. */
export async function marketingAll<T>(runs: readonly Promise<T>[]):
  Promise<T[]> {
  const ended = await Promise.allSettled(runs);
  const bad = ended.find((x) => x.status === "rejected");
  if (bad) throw bad.reason;
  return ended.map((x) => (x as PromiseFulfilledResult<T>).value);
}

/** A step that may run now: its task, and whether it may spend. */
export type MarketingReady = { step: MarketingStep; task: MarketingTask;
  paid: boolean };

/** Makes the step's task and applies the bound, budget and payment rules.
 * `reserved` is the number of runs already promised in this batch; they
 * count against the bound as if they had run. "stopped" means nothing
 * will run; "bound" that the bound is reached. */
export async function marketingPrepareStep(p: Ports, d: Deps,
  v: MarketingView, s: MarketingStep, w: MarketingWalk, limit: number,
  retries = 1, reserved = 0, quiet = false):
  Promise<MarketingReady | "stopped" | "bound"> {
  const now = await p.clock.now();
  if (!now.ok) return "stopped";
  const gate = stepGate(p, d, s.artifact, marketingTaskId(v.client, s));
  if (gate) await marketingResumePaid(p.store, v.client,
    marketingTaskId(v.client, s), v.period, gate);
  const t = await marketingEnsureTask(p.store, v.client, s, v, now.instant,
    retries, d.lessons && (() => marketingLessonTodo(d.lessons!, v.client,
      s, marketingTaskId(v.client, s), now.instant)));
  if (!t.ok) return "stopped";
  const o = t.outcome;
  if (o.kind === "stopped") {
    await marketingTellUnclosed(p, v.client, o.task);
    w.stopped.push({ task: o.task, why: o.why });
    if (o.first) await tellOnce(p, v.client, o.task, "stopped");
    return "stopped";
  }
  if (await countRuns(p, v.client, v.period) + reserved >= limit) {
    if (!quiet) await p.notify.put(v.client, { to: { kind: "operator" },
      kind: "operator-advice", refersTo: [marketingKeyedId("bound",
        v.client, v.period)],
      idempotencyKey: `bound-${v.client}-${v.period}` });
    return "bound";
  }
  const money = await budgetOk(p, d, v.client, s);
  if (money === "no") {
    await marketingSetTask(p.store, v.client, o.task.id, "blocked",
      { reason: "budget", at: now.instant });
    w.stopped.push({ task: o.task.id, why: "the piece is past its "
      + "ceiling or its attempts, or its facts cannot be read" });
    await tellOnce(p, v.client, o.task.id, "budget");
    return "stopped";
  }
  if (!await marketingStepPaid(p, d, o.task, v.period, w, now.instant)) {
    return "stopped";
  }
  return { step: s, task: o.task, paid: money === "paid" };
}

/** The payment rule for a step on this document; undefined: no gate. */
export function stepGate(p: Ports, d: Deps, artifact: string,
  task?: string) {
  const may = d.maySpend;
  return may && ((client: string, period: string) => marketingStepGate(
    p.store, may, { client, period, artifact,
      ...(task ? { task } : {}) }));
}

/** Asked before every agent step: an unpaid one is blocked for payment,
 * to be taken up from here once paid. */
export async function marketingStepPaid(p: Ports, d: Deps,
  task: MarketingTask, period: string, w: MarketingWalk, at: string):
  Promise<boolean> {
  const gate = stepGate(p, d, task.artifact, task.id);
  if (!gate) return true;
  const g = await gate(task.client, period);
  if (g.ok) return true;
  await marketingSetTask(p.store, task.client, task.id, "blocked",
    { reason: "payment", at });
  w.stopped.push({ task: task.id, why: g.reason });
  await tellOnce(p, task.client, task.id, "unpaid");
  return false;
}

/** Whether the step is a maker's on a piece the judge scores. */
const judgedMake = (s: MarketingStep) => (s.kind === "start"
  || s.kind === "submit") && s.by !== "person" && s.by !== "client"
  && marketingVisualKindOf(s.artifact) !== null;

/** A piece the judge did not pass: told to the operator with every
 * round's verdict, and the task stopped. Never silent (LEDGER 4oi). */
async function stopPiece(p: Ports, r: MarketingReady, w: MarketingWalk,
  out: Exclude<MarketingJudgeLoopResult, { status: "pass" }>):
  Promise<string> {
  const s = r.step;
  const why = out.status === "held"
    ? `the judge sent it back ${out.rounds.length} times: held for the `
      + "operator" : out.why;
  const now = await p.clock.now();
  await marketingSetTask(p.store, r.task.client, r.task.id, "blocked",
    { reason: "no-progress", at: now.ok ? now.instant
      : "1970-01-01T00:00:00.000Z", note: why });
  await tellOnce(p, r.task.client, r.task.id, "judge-held");
  w.held = [...(w.held ?? []), { artifact: s.artifact,
    version: s.version, ...(s.key === undefined ? {} : { key: s.key }),
    why, verdicts: out.rounds.map((x) => x.verdict) }];
  return out.status;
}

/** The judge's loop for a maker's piece (LEDGER 4oi): judged, sent
 * back to the same agent with the reasons quoted, made again, judged
 * again, to the round limit. Without a judge the flow does not judge. */
async function judged(p: Ports, d: Deps, r: MarketingReady,
  w: MarketingWalk, state: string): Promise<string> {
  if (state !== "done" || d.judge === undefined || !judgedMake(r.step)) {
    return state;
  }
  const { step, task } = r;
  const out = await marketingJudgeLoop({
    judge: ({ round }) => d.judge!({ client: task.client, step, round }),
    remake: async ({ reasons }) => await run(p, d,
      { ...step, kind: "submit" }, { ...task,
        todo: marketingBackTodo(step, reasons) }) === "done" });
  return out.status === "pass" ? state : stopPiece(p, r, w, out);
}

/** Runs a step made ready, and notes it in the walk with its times. */
export async function marketingExecuteStep(p: Ports, d: Deps,
  r: MarketingReady, w: MarketingWalk, batch = 1): Promise<string> {
  const from = await p.clock.now();
  const state = await judged(p, d, r, w,
    await run(p, d, r.step, r.task));
  if (state === "pending") return state;
  const to = await p.clock.now();
  w.ran.push({ task: r.task.id, step: r.step.kind,
    artifact: r.step.artifact, agent: r.task.agent, state, batch,
    ...(from.ok ? { startedAt: from.instant } : {}),
    ...(to.ok ? { endedAt: to.instant } : {}) });
  return state;
}

/** Takes one step if it may be taken: "ran", "stopped" (nothing run), or
 * "bound" when the number of runs for the period has been reached. */
export async function marketingRunStep(p: Ports, d: Deps, v: MarketingView,
  s: MarketingStep, w: MarketingWalk, limit: number, retries = 1):
  Promise<"ran" | "stopped" | "bound"> {
  const r = await marketingPrepareStep(p, d, v, s, w, limit, retries);
  if (typeof r === "string") return r;
  await marketingExecuteStep(p, d, r, w);
  return "ran";
}
