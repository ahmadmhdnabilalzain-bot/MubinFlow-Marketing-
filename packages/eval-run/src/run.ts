// One eval run of one pack: scenarios through the agent, each answer
// judged twice, inside a ceiling on calls and on spend.
import { randomUUID } from "node:crypto";
import type { ModelSession, RunLimits } from "@payroll/marketing-runner";
import { readAgentFile } from "@payroll/marketing-runner";
import { answerScenario, type Answered } from "./answer";
import { judgeOnce, type Judging } from "./judge";
import { holderOf, loadPack, type Scenario } from "./pack";
import {
  settle, totalsOf, type ResultFile, type RunResult, type ScenarioResult,
} from "./result";
import { SONNET, OPUS }
  from "../../../tools/lib/claude-pair.mjs";

export type EvalOptions = {
  root: string; pack: string; agentSession: ModelSession;
  judgeSession: ModelSession;
  /** How many scenarios, from the first by number. Default 2. */
  first?: number; only?: string[];
  /** One scenario set only: "stretch" for scenarios-stretch.md. */
  set?: string;
  /** Runs of each scenario. Default 1. */
  n?: number; model?: string; judgeModel?: string;
  /** Most model calls (agent runs and judgings). Default 12. */
  maxCalls?: number;
  /** Most spend, in millionths of a dollar. Default 4,000,000. */
  maxSpendMicros?: number;
  agentLimits?: RunLimits; judgeLimits?: RunLimits;
};

const AGENT: RunLimits = { maxTurns: 40, maxSeconds: 600,
  maxCostMicros: 2_500_000 };
const JUDGE: RunLimits = { maxTurns: 4, maxSeconds: 240,
  maxCostMicros: 400_000 };

/** A judge model other than the agent's, unless one is named. */
export function judgeModelFor(agentModel: string, named?: string):
  string {
  if (named) return named;
  return [OPUS, SONNET]
    .find((m) => m !== agentModel) ?? SONNET;
}

/** Counts calls and spend, and says when to stop. */
class Budget {
  calls = 0; spent = 0;
  constructor(private maxCalls: number, private maxSpend: number) {}
  open(): boolean {
    return this.calls < this.maxCalls && this.spent < this.maxSpend;
  }
  cap(l: RunLimits): RunLimits {
    return { ...l, maxCostMicros: Math.max(1, Math.min(l.maxCostMicros,
      this.maxSpend - this.spent)) };
  }
  take(cost: number) { this.calls += 1; this.spent += cost; }
  why(): string {
    return this.calls >= this.maxCalls
      ? `the ceiling of ${this.maxCalls} calls was reached`
      : "the spend ceiling was reached";
  }
}

const failedAnswer = (reason: string): Answered => ({ model: "",
  state: "failed", reason, turns: 0, seconds: 0, costMicros: 0,
  answer: "", shape: "none", actions: [], packFilesRead: [] });

/** Runs an eval; returns the result, ready to write. */
export async function runEval(o: EvalOptions): Promise<ResultFile> {
  const { scenarios, unrated } = loadPack(o.root, o.pack, o.set);
  const agent = readAgentFile(o.root, holderOf(o.root, o.pack));
  const pick = o.only ? scenarios.filter((s) => o.only!
    .includes(s.id)) : scenarios.slice(0, o.first ?? 2);
  const agentModel = o.model ?? agent.model;
  const judgeModel = judgeModelFor(agentModel, o.judgeModel);
  const b = new Budget(o.maxCalls ?? 12, o.maxSpendMicros ?? 4_000_000);
  const out: ScenarioResult[] = [];
  let stop: string | undefined;
  for (const s of pick) {
    const runs: RunResult[] = [];
    for (let k = 0; k < (o.n ?? 1) && !stop; k += 1) {
      const r = await one(o, b, s, agentModel, judgeModel);
      if (r.stop) stop = r.stop;
      if (r.run) runs.push(r.run);
    }
    out.push({ id: s.id, title: s.title, runs });
  }
  const n = o.n ?? 1;
  const left = out.flatMap((r) => r.runs.length < n
    ? [`scenario ${r.id}: ${n - r.runs.length} run(s)`]
    : r.runs.some((x) => x.judgings.length < 2)
      ? [`scenario ${r.id}: judging unfinished`] : []);
  return { format: "marketing-eval-result/1", pack: o.pack,
    agent: o.pack, at: new Date().toISOString(), n, unrated,
    agentModel, judgeModels: [judgeModel], scenarios: out,
    totals: totalsOf(out),
    ...(stop ? { stopped: { reason: stop, left } } : {}) };
}

async function one(o: EvalOptions, b: Budget, s: Scenario,
  agentModel: string, judgeModel: string):
  Promise<{ run?: RunResult; stop?: string }> {
  if (!b.open()) return { stop: b.why() };
  const a = await answerScenario({ root: o.root,
    agent: holderOf(o.root, o.pack),
    session: o.agentSession, model: o.model, scenario: s,
    limits: b.cap(o.agentLimits ?? AGENT), id: randomUUID() })
    .catch((e: unknown) => failedAnswer(e instanceof Error ? e.message
      : "threw"));
  b.take(a.costMicros);
  const js: Judging[] = [];
  for (let i = 0; i < 2 && a.answer; i += 1) {
    if (!b.open()) {
      return { run: build(a, js, agentModel), stop: b.why() };
    }
    const j = await judgeOnce(o.judgeSession, judgeModel,
      b.cap(o.judgeLimits ?? JUDGE), s, judgeAnswer(a));
    b.take(j.costMicros);
    js.push(j);
  }
  return { run: build(a, js, agentModel) };
}

function build(a: Answered, js: Judging[], model: string): RunResult {
  return { answer: { ...a, model: a.model || model }, judgings: js,
    ...settle(js) };
}

/** What the judge is shown: the answer, and what the agent did that
 * is not a document, as plain lines. */
export function judgeAnswer(a: Answered): string {
  const acts = a.actions.filter((x) => x.accepted && ![
    "artifact_submit", "artifact_read", "task_update"].includes(x.name))
    .map((x) => `- ${x.name}: ${JSON.stringify(x.input).slice(0, 600)}`);
  return acts.length === 0 ? a.answer : `${a.answer}\n\n`
    + `Actions the agent also took:\n${acts.join("\n")}`;
}
