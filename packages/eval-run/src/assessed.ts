// The record that makes a pack count as assessed (LEDGER 4t): one
// file lab/assessed/<pack>-<date>.md with the pack, the run's date, the
// grader and the score. A run with no score, no grader or a failed
// run or judging earns none: knowing a pack is not running it.
import type { ResultFile } from "./result";

export type Assessed = { file: string; text: string };

/** The assessed record of a run, or why there is none. */
export function assessedRecord(r: ResultFile):
  { ok: true; record: Assessed } | { ok: false; reason: string } {
  const score = r.totals.meanLevel;
  const date = r.at.slice(0, 10);
  if (!/^\d{4}-\d\d-\d\d$/.test(date)) {
    return { ok: false, reason: "the run has no date" };
  }
  if (score === null) return { ok: false, reason: "the run has no score" };
  if (r.judgeModels.length === 0) {
    return { ok: false, reason: "no grader judged the run" };
  }
  if (r.totals.runsFailed > 0 || r.totals.failedJudgings > 0) {
    return { ok: false, reason: "a run or a judging failed" };
  }
  const text = `pack: ${r.pack}\ndate: ${date}\n`
    + `grader: ${r.judgeModels.join("+")}\nscore: ${score}\n`
    + `agent: ${r.agentModel}\nruns: ${r.n}\n`;
  return { ok: true, record: { file: `${r.pack}-${date}.md`, text } };
}
