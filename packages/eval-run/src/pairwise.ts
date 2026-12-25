// Pairwise mode: the same brief answered with the pack and by the bare
// model; the two outputs judged in both orders. Repeated runs add up
// into a report per pack.
import { randomUUID } from "node:crypto";
import type { ModelSession, RunLimits } from "@payroll/marketing-runner";
import { readAgentFile } from "@payroll/marketing-runner";
import { answerScenario } from "./answer";
import { judgeModelFor } from "./run";
import { holderOf, loadPack, type Scenario } from "./pack";
import { bareAnswer } from "./bare";
import { judgePair, pairPrompt, settlePair, type Judged,
  type Settled } from "./pairwise-judge";
import { bandOf, type Band } from "./style";
import { shapeOf, type Shape } from "./length-control";

export type PairOptions = {
  root: string; pack: string; packSession: ModelSession;
  bareSession: ModelSession; judgeSession: ModelSession;
  only?: string[]; set?: string; first?: number; n?: number; model?: string;
  judgeModel?: string; ratio?: number; maxCalls?: number;
  limits?: RunLimits; judgeLimits?: RunLimits;
};

export type PairRun = { scenario: string; run: number; band: Band;
  failed?: string; judged: Judged[]; settled: Settled;
  /** Words and markdown marks of each answer as given, before the
   * judge saw them in one format. Absent in older files. */
  packShape?: Shape; bareShape?: Shape };

export type PairFile = { format: "marketing-pairwise-result/1";
  pack: string; at: string; n: number; agentModel: string;
  judgeModel: string; ratio: number; runs: PairRun[];
  stopped?: string };

const LIM: RunLimits = { maxTurns: 40, maxSeconds: 600,
  maxCostMicros: 2_500_000 };
const JLIM: RunLimits = { maxTurns: 4, maxSeconds: 240,
  maxCostMicros: 400_000 };

/** Runs the pairwise comparison; never throws on a model failure. */
export async function runPairwise(o: PairOptions): Promise<PairFile> {
  const { scenarios } = loadPack(o.root, o.pack, o.set);
  const agent = readAgentFile(o.root, holderOf(o.root, o.pack));
  const pick = o.only ? scenarios.filter((s) => o.only!
    .includes(s.id)) : scenarios.slice(0, o.first ?? 2);
  const model = o.model ?? agent.model;
  const judgeModel = judgeModelFor(model, o.judgeModel);
  const ratio = o.ratio ?? 1.25;
  const runs: PairRun[] = [];
  let calls = 0;
  let stopped: string | undefined;
  for (const s of pick) {
    for (let k = 0; k < (o.n ?? 1) && !stopped; k += 1) {
      if (calls + 4 > (o.maxCalls ?? 24)) {
        stopped = `the ceiling of ${o.maxCalls ?? 24} calls was reached`;
        break;
      }
      calls += 4;
      runs.push(await one(o, s, k + 1, model, judgeModel, ratio));
    }
  }
  return { format: "marketing-pairwise-result/1", pack: o.pack,
    at: new Date().toISOString(), n: o.n ?? 1, agentModel: model,
    judgeModel, ratio, runs, ...(stopped ? { stopped } : {}) };
}

async function one(o: PairOptions, s: Scenario, run: number,
  model: string, judgeModel: string, ratio: number): Promise<PairRun> {
  const [p, b] = await Promise.all([
    answerScenario({ root: o.root, agent: holderOf(o.root, o.pack),
      session: o.packSession,
      model: o.model, scenario: s, limits: o.limits ?? LIM,
      id: randomUUID() }).then((a) => a.answer, () => ""),
    bareAnswer(o.bareSession, model, o.limits ?? LIM, s)]);
  const band = bandOf(p, b, ratio);
  const none: PairRun = { scenario: s.id, run, band, judged: [],
    packShape: shapeOf(p), bareShape: shapeOf(b),
    settled: { winner: "tie", weight: 0, reasons: [], agreed: false } };
  if (!p || !b) {
    return { ...none, failed: !p ? "the pack run gave no output"
      : "the bare run gave no output" };
  }
  const lim = o.judgeLimits ?? JLIM;
  const ask = (x: string, y: string) => judgePair(o.judgeSession,
    judgeModel, lim, pairPrompt(s.input, s.rubric, x, y));
  const one1 = await ask(band.a, band.b);
  const two = await ask(band.b, band.a);
  return { scenario: s.id, run, band, judged: [one1, two],
    packShape: shapeOf(p), bareShape: shapeOf(b),
    settled: settlePair(one1, two) };
}
