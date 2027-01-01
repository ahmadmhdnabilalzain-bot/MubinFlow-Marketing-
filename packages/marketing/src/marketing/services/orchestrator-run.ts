// One step: its task, the budget rule, the run, the cost and the stop.
import type { MarketingView } from "./orchestrator-facts";
import { marketingOpenerOf } from "./orchestrator-steps";
import { marketingClientRow } from "./consent-row";
import { MARKETING_HELD, marketingHeldReopened } from "./held-again";
import { marketingAlarmTask } from "./orchestrator-figures";
import type { MarketingTask } from "@payroll/contract";
import type { MarketingStep } from "@payroll/engine/marketing";
import { marketingCeilingStops } from "./run-ceiling";
import { MARKETING_FREE_STEP_KINDS } from "@payroll/engine/marketing";
import { marketingVisualKindOf } from "@payroll/contract";
import { marketingKeyedId } from "./common";
import { marketingResumePaid, marketingStepGate } from "./pay-period";
import { marketingPieceIdFor, marketingPieceIdOf } from "./piece-id";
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
  marketingKeepRun, marketingRunInstant, marketingRunStarted,
  marketingTalkUnpaid,
  marketingTellOnce as tellOnce,
} from "./orchestrator-keep";
import {
  marketingBlockedSince, marketingOpening, marketingOpeningOver,
  marketingTellBound, marketingTellStopped,
} from "./orchestrator-opening";
import { marketingFinishKept } from "./orchestrator-kept";
import { marketingTalkTaskDial, type MarketingTalkCall } from "./talk-dial";
import { marketingKeptAll, marketingUnreadTell } from "./talks-read";
import { marketingTalksOwed, marketingTellUnclosed } from "./talks-unclosed";

type Ports = MarketingOrchestratorPorts;
type Deps = MarketingOrchestratorDeps;

export { marketingPieceIdOf };

/** Whether the run the step asks for may be made. A step on a stored
 * piece is the piece's next declared step with no accepted job; it may
 * not be attempted, or a fact is unreadable, and the run is refused. */
export async function budgetOk(p: Ports, d: Deps, client: string,
  s: MarketingStep, v: MarketingView): Promise<"free" | "paid" | "no"> {
  if (s.key === undefined) return "free";
  // which order's piece cannot be read: the unread is noted where it is
  // read, and the run is refused
  const id = await marketingPieceIdFor(p.store, client, s.key, s.artifact,
    { ...marketingOpenerOf(v, s),
      ...(s.order ? { jobNumber: s.order } : {}), period: s.period })
    .catch(() => null);
  if (id === null) return "no";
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
  Promise<number | "unread"> {
  const t = await marketingKeptAll(p.store, client, "task",
    (x) => x.period === period);
  const r = await marketingKeptAll(p.store, client, "agent-run");
  // unread: the bound cannot be judged, so nothing runs; the row tells
  if (t.is === "unread" || r.is === "unread") return "unread";
  const ids = new Set(t.records.map((x) => x.record.id));
  return r.records.filter((x) => ids.has(x.record.task)).length;
}

async function ask(p: Ports, tools: ReturnType<Deps["tools"]["forRun"]>,
  task: MarketingTask) {
  try {
    return await p.runner.run(task.client, { task, tools });
  } catch (e) {
    return { ok: false as const, cause: e, message: `the runner threw: ${
      e instanceof Error ? e.message : "unknown"}` };
  }
}

type Asked = Awaited<ReturnType<typeof ask>>;

async function run(p: Ports, d: Deps, s: MarketingStep,
  task: MarketingTask): Promise<string> {
  const client = task.client;
  // talks that cannot be read now would leave a paid run unsettled, and
  // a task that cannot be written would be bought again: neither runs
  if (await marketingTalksOwed(p.store, task) === null
    || !(await marketingSetTask(p.store, client, task.id, "running")).ok) {
    const at = await p.clock.now();
    if (at.ok) await marketingUnreadTell(p.store, client, at.instant);
    return "pending";
  }
  // the start is on file before anything is bought; one start at a time
  if (!await marketingRunStarted(p, task)) {
    const at = await p.clock.now();
    if (at.ok) await marketingUnreadTell(p.store, client, at.instant);
    return "pending";
  }
  const live = { ...task, state: "running" as const };
  const tools = d.tools.forRun({ client, agent: task.agent, task: live,
    step: s });
  return marketingKeepRun(p, d, task, await ask(p, tools, live));
}

/** Takes up the runs placed earlier and since ended: each task still
 * running whose run the runner has an end for is kept as a run that
 * was waited for would be; and each run already kept is finished.
 * Returns how many were taken up. */
export async function marketingTakeUp(p: Ports, d: Deps, client: string,
  period: string): Promise<number> {
  let n = await marketingFinishKept(p, d, client);
  if (p.runner.collect === undefined) return n;
  const l = await marketingKeptAll(p.store, client, "task",
    (x) => x.state === "running"
      && (x.period === period || x.artifact === "consult"
        || marketingAlarmTask(x)));
  // unread: counted here, told by the walk
  if (l.is === "unread") return n;
  for (const t of l.records) {
    const r = await p.runner.collect(client, t.record).catch(() => undefined);
    if (r === undefined || (!r.ok && r.code === "pending")) continue;
    await marketingKeepRun(p, d, t.record, r);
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
  retries = 1, reserved = 0, quiet = false, ceiling?: number):
  Promise<MarketingReady | "stopped" | "bound"> {
  const now = await p.clock.now();
  if (!now.ok) return "stopped";
  const gate = stepGate(p, d, s.artifact, marketingTaskId(v.client, s));
  if (gate) await marketingResumePaid(p.store, v.client,
    marketingTaskId(v.client, s), v.period, gate);
  const t = await marketingEnsureTask(p.store, v.client, s, v, now.instant,
    retries, d.lessons && (() => marketingLessonTodo(d.lessons!, v.client,
      s, marketingTaskId(v.client, s), now.instant)));
  if (!t.ok) {
    // a task the store refuses is named, never swallowed
    const task = marketingTaskId(v.client, s);
    w.stopped.push({ task, why: t.message });
    await tellOnce(p, v.client, task, "stopped", await marketingOpening(
      p.store, v.client, `the task ${task}`, now.instant, now.instant));
    return "stopped";
  }
  await marketingOpeningOver(p.store, v.client,
    `the task ${marketingTaskId(v.client, s)}`);
  const o = t.outcome;
  if (o.kind === "stopped") {
    await marketingTellUnclosed(p, v.client, o.task);
    w.stopped.push({ task: o.task, why: o.why });
    if (o.first) await marketingTellStopped(p, v.client, o.task, now.instant);
    return "stopped";
  }
  // a step on another period's document is held to that period too
  const own = o.task.period;
  const inOwn = await countRuns(p, v.client, own!);
  const inView = own === v.period ? inOwn
    : await countRuns(p, v.client, v.period);
  // uncountable is not full: nothing runs, and only the unread row tells
  if (inOwn === "unread" || inView === "unread") return "stopped";
  if (ceiling !== undefined && await marketingCeilingStops(p.store,
    v.client, own!, inOwn + reserved, ceiling, o.task.artifact,
    now.instant)) return "bound";
  if (inView + reserved >= limit
    || ceiling === undefined && own !== v.period
      && inOwn + reserved >= limit) {
    if (!quiet) {
      await marketingTellBound(p, v.client, v.period, reserved
        + Math.max(inView, own === v.period ? inView : inOwn));
    }
    return "bound";
  }
  const money = await budgetOk(p, d, v.client, s, v);
  if (money === "no") {
    const since = await marketingBlockedSince(p, v.client, o.task.id, "budget",
      now.instant);
    w.stopped.push({ task: o.task.id, why: "the piece is past its "
      + "ceiling or its attempts, or its facts cannot be read" });
    await tellOnce(p, v.client, o.task.id, "budget", since);
    return "stopped";
  }
  if (!await marketingStepPaid(p, d, o.task, v.period, w, now.instant)) {
    return "stopped";
  }
  return { step: s, task: o.task, paid: money === "paid" };
}

/** The payment rule for a step; undefined: no gate. */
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
  const since = await marketingBlockedSince(p, task.client, task.id,
    "payment", at);
  w.stopped.push({ task: task.id, why: g.reason });
  await tellOnce(p, task.client, task.id, "unpaid", since);
  await marketingTalkUnpaid(p, task, g.reason);
  return false;
}

/** Whether the step is a maker's on a piece the judge scores. */
const judgedMake = (s: MarketingStep) => (s.kind === "start"
  || s.kind === "submit") && s.by !== "person" && s.by !== "client"
  && marketingVisualKindOf(s.artifact) !== null;

/** The rounds used up end nothing (5dg): a team row, whose goOn has
 * the maker work and be judged again. */
async function heldRow(p: Ports, r: MarketingReady, why: string,
  reasons: string[]) {
  await marketingHeldReopened(p.store, r.task.client, r.task.id);
  const at = await marketingRunInstant(p);
  if (!await marketingClientRow(p.store, r.task.client,
    `${MARKETING_HELD}${r.task.id}`, `${r.step.artifact}: ${why}. `
    + reasons.join("; "), at)) {
    throw new Error(`nobody was told of the held piece ${r.task.id}`);
  }
}

/** A piece the judge did not pass: told to the operator with every
 * round's verdict, and the task stopped. Never silent (LEDGER 4oi). */
async function stopPiece(p: Ports, r: MarketingReady, w: MarketingWalk,
  out: Exclude<MarketingJudgeLoopResult, { status: "pass" }>):
  Promise<string> {
  const s = r.step;
  const why = out.status === "held"
    ? `the judge sent it back ${out.rounds.length} times: held for the `
      + "operator" : out.why;
  const at = await marketingRunInstant(p);
  await marketingSetTask(p.store, r.task.client, r.task.id, "blocked",
    { reason: "no-progress", at, note: why });
  await tellOnce(p, r.task.client, r.task.id, "judge-held", at);
  if (out.status === "held") {
    await heldRow(p, r, why, out.rounds.at(-1)?.reasons ?? []);
  }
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
  r: MarketingReady, w: MarketingWalk, batch = 1,
  call?: MarketingTalkCall): Promise<string> {
  const from = await p.clock.now();
  // a talk's turn is run only where its call is due and on file
  if ((call ?? (from.ok ? await marketingTalkTaskDial(p.store, r.task,
    from.instant) : "wait")) === "wait") return "pending";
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
