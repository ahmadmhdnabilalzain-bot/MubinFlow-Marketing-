// Reads many result files and lays them side by side: a table, pack
// by pack and run by run.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { ResultFile } from "./result";

/** Every result file in a folder, by pack then time. */
export function readResults(dir: string): ResultFile[] {
  return readdirSync(dir).filter((f) => f.endsWith(".json")).sort()
    .map((f) => JSON.parse(readFileSync(path.join(dir, f), "utf8")))
    .filter((r): r is ResultFile => r?.format
      === "marketing-eval-result/1")
    .sort((a, b) => a.pack.localeCompare(b.pack)
      || a.at.localeCompare(b.at));
}

const usd = (m: number) => `$${(m / 1e6).toFixed(2)}`;
const cell = (v: number | null | undefined) => v == null ? "-"
  : String(v);

function mean(xs: (number | null)[] | undefined): number | null {
  const v = (xs ?? []).filter((x): x is number => x !== null);
  return v.length === 0 ? null : Math.round(v.reduce((a, b) => a + b, 0)
    / v.length * 100) / 100;
}

/** One row per result file; one column per scenario number. */
export function table(rs: ResultFile[]): string {
  const idOf = (s: { id?: string; number?: number }) =>
    s.id ?? String(s.number);
  const nums = [...new Set(rs.flatMap((r) => r.scenarios.map(idOf)))]
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
  const head = ["pack", "run at", "n", "agent model", "judge",
    ...nums.map((n) => `s${n}`), "mean", "unsettled", "failed",
    "cost", "secs"];
  const rows = rs.map((r) => [r.pack, r.at.slice(0, 16), String(r.n),
    r.agentModel, r.judgeModels.join("+"),
    ...nums.map((n) => cell(mean(r.scenarios.find((s) => idOf(s) === n)
      ?.runs.map((x) => x.level)))), cell(r.totals.meanLevel),
    String(r.totals.unsettledLines), String(r.totals.failedJudgings
      + r.totals.runsFailed), usd(r.totals.costMicros),
    String(Math.round(r.totals.seconds))]);
  const line = (c: string[]) => `| ${c.join(" | ")} |`;
  return [line(head), line(head.map(() => "---")), ...rows.map(line)]
    .join("\n");
}
