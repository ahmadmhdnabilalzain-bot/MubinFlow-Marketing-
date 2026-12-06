// The result file: its shape, its totals, and where it may be written.
import {
  existsSync, mkdirSync, realpathSync, writeFileSync,
} from "node:fs";
import path from "node:path";
import type { Answered } from "./answer";
import type { Judging } from "./judge";

export type Settled = { id: string; a: number | "not-shown";
  b: number | "not-shown"; unsettled: boolean };

export type RunResult = { answer: Answered; judgings: Judging[];
  lines: Settled[]; level: number | null };

export type ScenarioResult = { number: number; title: string;
  runs: RunResult[] };

export type Totals = { calls: number; costMicros: number;
  seconds: number; meanLevel: number | null; judgings: number;
  failedJudgings: number; unsettledLines: number; runsFailed: number };

export type ResultFile = {
  format: "marketing-eval-result/1"; pack: string; agent: string;
  at: string; n: number; unrated: number[]; judgeModels: string[];
  agentModel: string;
  scenarios: ScenarioResult[]; totals: Totals;
  stopped?: { reason: string; left: string[] };
};

const mean = (xs: number[]) => xs.length === 0 ? null
  : Math.round(xs.reduce((a, b) => a + b, 0) / xs.length * 100) / 100;

/** Pairs the two judgings line by line; a line is unsettled where
 * they differ by more than one point. */
export function settle(j: Judging[]): { lines: Settled[];
  level: number | null } {
  const ok = j.filter((x) => x.ok);
  const [a, b] = ok;
  if (!a) return { lines: [], level: null };
  const lines = a.scores.map((s, i): Settled => {
    const o = b?.scores[i]?.score ?? s.score;
    const gap = typeof s.score === "number" && typeof o === "number"
      ? Math.abs(s.score - o) : 0;
    return { id: s.id, a: s.score, b: o, unsettled: gap > 1 };
  });
  const lv = lines[0];
  const vals = [lv?.a, lv?.b].filter((v): v is number =>
    typeof v === "number");
  return { lines, level: mean(vals) };
}

/** The totals over every run of every scenario. */
export function totalsOf(s: ScenarioResult[]): Totals {
  const runs = s.flatMap((x) => x.runs);
  const js = runs.flatMap((r) => r.judgings);
  const cost = runs.reduce((t, r) => t + r.answer.costMicros
    + r.judgings.reduce((u, j) => u + j.costMicros, 0), 0);
  const secs = runs.reduce((t, r) => t + r.answer.seconds
    + r.judgings.reduce((u, j) => u + j.seconds, 0), 0);
  return { calls: runs.length + js.length, costMicros: cost,
    seconds: Math.round(secs * 10) / 10,
    meanLevel: mean(runs.map((r) => r.level)
      .filter((v): v is number => v !== null)),
    judgings: js.length, failedJudgings: js.filter((j) => !j.ok).length,
    unsettledLines: runs.reduce((t, r) => t
      + r.lines.filter((l) => l.unsettled).length, 0),
    runsFailed: runs.filter((r) => r.answer.state === "failed").length };
}

/** The nearest folder that exists, resolved through links. */
function real(p: string): string {
  let cur = path.resolve(p);
  const tail: string[] = [];
  while (!existsSync(cur)) {
    tail.unshift(path.basename(cur));
    cur = path.dirname(cur);
  }
  return path.join(realpathSync(cur), ...tail);
}

/** Throws when `out` is inside `root`: results never enter the
 * repository. */
export function refuseInside(out: string, root: string): void {
  const rel = path.relative(real(root), real(out));
  if (rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel))) {
    throw new Error("the output folder must be outside the repository");
  }
}

/** Writes the result under `out`; returns the file's path. */
export function writeResult(out: string, root: string, r: ResultFile):
  string {
  refuseInside(out, root);
  mkdirSync(out, { recursive: true });
  const stamp = r.at.replace(/[:.]/g, "-");
  const file = path.join(out, `${r.pack}-${stamp}.json`);
  writeFileSync(file, `${JSON.stringify(r, null, 1)}\n`);
  return file;
}
