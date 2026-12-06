// One step: its task, the budget rule, the run, the cost and the stop.
import type { MarketingAgentRun, MarketingTask } from "@payroll/contract";
import type { MarketingStep } from "@payroll/engine/marketing";
import { MARKETING_FREE_STEP_KINDS } from "@payroll/engine/marketing";
import { marketingKeyedId } from "./common";
import type { MarketingView } from "./orchestrator-facts";
import type {
  MarketingOrchestratorDeps, MarketingOrchestratorPorts, MarketingWalk,
} from "./orchestrator";
import {
  marketingEnsureTask, marketingSetTask,
} from "./orchestrator-tasks";

type Ports = MarketingOrchestratorPorts;
type Deps = MarketingOrchestratorDeps;

async function tellOnce(p: Ports, client: string, ref: string, key: string) {
  await p.notify.put(client, { to: { kind: "operator" },
    kind: "operator-advice", refersTo: [ref],
    idempotencyKey: `${key}-${ref}` });
}

/** The id of the stored piece a step's key names: a step that comes
 * from a client's request uses the request's id as the piece's; a step
 * from a slot or a campaign uses the id the render tool makes. */
export function marketingPieceIdOf(client: string, key: string,
  fromRequest: boolean): string {
  return fromRequest ? key : marketingKeyedId("piece", client, key);
}

/** Whether the run the step asks for may be made. A step on a stored
 * piece is the piece's next declared step with no accepted job; it may
 * not be attempted, or a fact is unreadable, and the run is refused. */
async function budgetOk(p: Ports, d: Deps, client: string,
  s: MarketingStep): Promise<boolean> {
  if (s.key === undefined) return true;
  const asked = await p.store.get(client, "client-request", s.key);
  const id = marketingPieceIdOf(client, s.key, asked.ok);
  const piece = await p.store.get(client, "piece", id);
  if (!piece.ok) return piece.code === "not-found";
  const jobs = await p.store.list(client, "media-job",
    (j) => j.piece === id);
  if (!jobs.ok) return false;
  // A render costs nothing and is no paid attempt: it is never the next step.
  const next = piece.record.steps.find((st) =>
    !MARKETING_FREE_STEP_KINDS.includes(st.kind as string)
    && !jobs.records.some((j) => j.record.stepId === st.id
      && j.record.state === "accepted"));
  if (next === undefined) return true;
  const r = await d.meter.mayAttempt({ client, piece: id,
    step: next.id, callEstimate: Math.max(1, next.estimate) });
  return r.ok;
}

/** The runs made for the tasks of a period: the bound counts these. */
async function countRuns(p: Ports, client: string, period: string):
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

async function ask(p: Ports, tools: ReturnType<Deps["tools"]["forRun"]>,
  task: MarketingTask) {
  try {
    return await p.runner.run(task.client, { task, tools });
  } catch (e) {
    return { ok: false as const, message: `the runner threw: ${
      e instanceof Error ? e.message : "unknown"}` };
  }
}

async function run(p: Ports, d: Deps, s: MarketingStep,
  task: MarketingTask) {
  const client = task.client;
  await marketingSetTask(p.store, client, task.id, "running");
  const live = { ...task, state: "running" as const };
  const tools = d.tools.forRun({ client, agent: task.agent, task: live,
    step: s });
  const r = await ask(p, tools, live);
  if (!r.ok) {
    await failedRun(p, task, r.message);
    await marketingSetTask(p.store, client, task.id, "failed");
    await tellOnce(p, client, task.id, "failed");
    return "failed";
  }
  await p.store.create(client, "agent-run", r.run);
  if (r.run.actualCost > 0) {
    await d.meter.recordCost({ client, provider: "claude",
      cost: r.run.actualCost, source: { type: "run", id: r.run.id } });
  }
  const state = r.run.state === "done" ? "done" : "failed";
  await marketingSetTask(p.store, client, task.id, state);
  if (state === "failed") await tellOnce(p, client, task.id, "failed");
  return state;
}

/** Takes one step if it may be taken: "ran", "stopped" (nothing run), or
 * "bound" when the number of runs for the period has been reached. */
export async function marketingRunStep(p: Ports, d: Deps, v: MarketingView,
  s: MarketingStep, w: MarketingWalk, limit: number, retries = 1):
  Promise<"ran" | "stopped" | "bound"> {
  const now = await p.clock.now();
  if (!now.ok) return "stopped";
  const t = await marketingEnsureTask(p.store, v.client, s, v, now.instant,
    retries);
  if (!t.ok) return "stopped";
  const o = t.outcome;
  if (o.kind === "stopped") {
    w.stopped.push({ task: o.task, why: o.why });
    if (o.first) await tellOnce(p, v.client, o.task, "stopped");
    return "stopped";
  }
  if (await countRuns(p, v.client, v.period) >= limit) {
    await p.notify.put(v.client, { to: { kind: "operator" },
      kind: "operator-advice", refersTo: [marketingKeyedId("bound",
        v.client, v.period)],
      idempotencyKey: `bound-${v.client}-${v.period}` });
    return "bound";
  }
  if (!await budgetOk(p, d, v.client, s)) {
    await marketingSetTask(p.store, v.client, o.task.id, "blocked",
      { reason: "budget", at: now.instant });
    w.stopped.push({ task: o.task.id, why: "the piece is past its "
      + "ceiling or its attempts, or its facts cannot be read" });
    await tellOnce(p, v.client, o.task.id, "budget");
    return "stopped";
  }
  const state = await run(p, d, s, o.task);
  w.ran.push({ task: o.task.id, step: s.kind, artifact: s.artifact,
    agent: o.task.agent, state });
  return "ran";
}
