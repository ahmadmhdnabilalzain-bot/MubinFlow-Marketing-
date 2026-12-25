// Judge a measured voice take against its script, and decide what a
// line does next: accepted, one more try, or the manager's choice.
import { speechSeconds } from "./speech-timing";
import {
  GOOD_WINDOW, MAX_TRIES, SOFT_WINDOW, type Line, type LineStatus,
  type Take, type TakeJudgement,
} from "./narration-types";

/** How far a measured take is from the script's own time. */
export function judgeTake(line: Line, take: Take): TakeJudgement {
  const expected = speechSeconds(line.text, line.pace);
  const drift = expected === 0 ? 1
    : Math.abs(take.measuredSeconds - expected) / expected;
  const verdict = drift <= GOOD_WINDOW ? "good"
    : drift <= SOFT_WINDOW ? "soft" : "bad";
  return { line: line.id, attempt: take.attempt, expected,
    measured: take.measuredSeconds, drift, verdict };
}

/** Where a line stands, from its takes in attempt order. A soft take
 * is accepted only when an earlier try exists; after the last paid take
 * the manager decides. */
export function lineStatus(line: Line, takes: Take[]): LineStatus {
  const mine = takes.filter((t) => t.line === line.id)
    .sort((a, b) => a.attempt - b.attempt);
  if (mine.length === 0) {
    return { state: "retry", next: 1, why: "no take yet" };
  }
  for (const [i, t] of mine.entries()) {
    if (t.attempt !== i + 1) {
      return { state: "stop",
        why: `attempts of "${line.id}" skip or repeat a number` };
    }
    const j = judgeTake(line, t);
    if (j.verdict === "good") return { state: "accepted", take: j,
      soft: false };
    if (j.verdict === "soft" && i > 0) return { state: "accepted",
      take: j, soft: true };
  }
  if (mine.length >= MAX_TRIES) {
    return { state: "decide", takes: mine.map((t) => judgeTake(line, t)),
      why: `"${line.id}" missed its time in ${MAX_TRIES} takes; the `
        + "manager chooses one of them" };
  }
  return { state: "retry", next: mine.length + 1,
    why: "outside the window; try again at the same speed" };
}
