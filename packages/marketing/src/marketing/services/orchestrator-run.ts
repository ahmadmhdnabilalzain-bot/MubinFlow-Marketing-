// One step: its task, the budget rule, the run, the cost and the stop.
import type { MarketingTask } from "@payroll/contract";
import type { MarketingStep } from "@payroll/engine/marketing";
import type { MarketingView } from "./orchestrator-facts";
import type {
  MarketingOrchestratorDeps, MarketingOrchestratorPorts, MarketingWalk,
} from "./orchestrator";
import {
  marketingEnsureTask, marketingSetTask,
} from "./orchestrator-tasks";
import { marketingKeyedId } from "./common";

const MICROS = 1;

async function stopOnce(p: MarketingOrchestratorPorts, client: string,
  task: string, key: string) {
  await p.notify.put(client, { to: { kind: "operator" },
    kind: "operator-advice", refersTo: [task],
    idempotencyKey: `${key}-${task}` });
}

/** The piece a step is for, when its key names one that is stored. */
async function budgetOk(p: MarketingOrchestratorPorts,
  d: MarketingOrchestratorDeps, client: string, s: MarketingStep):
  Promise<boolean> {
  if (s.key === undefined) return true;
  const piece = await p.store.get(client, "piece", s.key);
  if (!piece.ok || piece.record.steps.length === 0) return true;
  for (const st of piece.record.steps) {
    const r = await d.meter.mayAttempt({ client, piece: s.key,
      step: st.id, callEstimate: Math.max(MICROS, st.estimate) });
    if (r.ok) return true;
  }
  return false;
}

async function countRuns(p: MarketingOrchestratorPorts, client: string,
  period: string): Promise<number> {
  const l = await p.store.list(client, "task", (t) => t.period === period
    && t.state !== "queued");
  return l.ok ? l.records.length : 0;
}

async function run(p: MarketingOrchestratorPorts,
  d: MarketingOrchestratorDeps, s: MarketingStep, task: MarketingTask) {
  const client = task.client;
  await marketingSetTask(p.store, client, task.id, "running");
  const live = { ...task, state: "running" as const };
  const tools = d.tools.forRun({ client, agent: task.agent, task: live,
    step: s });
  const r = await p.runner.run(client, { task: live, tools });
  if (!r.ok) {
    await marketingSetTask(p.store, client, task.id, "failed");
    return "failed";
  }
  await p.store.create(client, "agent-run", r.run);
  if (r.run.actualCost > 0) {
    await d.meter.recordCost({ client, provider: "claude",
      cost: r.run.actualCost, source: { type: "run", id: r.run.id } });
  }
  const state = r.run.state === "done" ? "done" : "failed";
  await marketingSetTask(p.store, client, task.id, state);
  return state;
}

/** Takes one step if it may be taken: "ran", "stopped" (nothing run), or
 * "bound" when the number of runs for the period has been reached. */
export async function marketingRunStep(p: MarketingOrchestratorPorts,
  d: MarketingOrchestratorDeps, v: MarketingView, s: MarketingStep,
  w: MarketingWalk, limit: number): Promise<"ran" | "stopped" | "bound"> {
  const now = await p.clock.now();
  if (!now.ok) return "stopped";
  const t = await marketingEnsureTask(p.store, v.client, s, v,
    now.instant);
  if (!t.ok) return "stopped";
  const o = t.outcome;
  if (o.kind === "stopped") {
    w.stopped.push({ task: o.task, why: o.why });
    if (o.first) await stopOnce(p, v.client, o.task, "stopped");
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
    await marketingSetTask(p.store, v.client, o.task.id,
      "waiting-for-person");
    w.stopped.push({ task: o.task.id, why: "the piece is past its "
      + "ceiling or its attempts" });
    await stopOnce(p, v.client, o.task.id, "budget");
    return "stopped";
  }
  const state = await run(p, d, s, o.task);
  w.ran.push({ task: o.task.id, step: s.kind, artifact: s.artifact,
    agent: o.task.agent, state });
  return "ran";
}
