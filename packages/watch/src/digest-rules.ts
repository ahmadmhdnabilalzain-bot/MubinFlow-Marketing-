// Which tasks are overdue or at risk, and the causes to alert on.
// A cause key stays the same while the cause does, so it is raised
// once: an overdue task is keyed by its id and due time (a moved
// deadline is a new cause); a risk by its id, reason and due time.
import type { Cause } from "./rules";
import type { DigestItem, DigestRules, TaskRow } from "./digest-types";
import { DEFAULT_DIGEST_RULES } from "./digest-types";

const HOUR = 3_600_000;

function item(t: TaskRow, now: number, r: DigestRules):
  DigestItem | null {
  if (t.state === "done") return null;
  const due = Date.parse(t.dueAt);
  if (Number.isNaN(due)) return null;
  const diff = (due - now) / HOUR;
  if (diff < 0) return { task: t, kind: "overdue",
    hours: Math.floor(-diff), reason: "overdue" };
  if (diff > r.riskWindowHours) return null;
  const hours = Math.floor(diff);
  if (t.state === "blocked") return { task: t, kind: "at-risk",
    hours, reason: "blocked" };
  if (t.percentDone < r.minPercentInWindow) return { task: t,
    kind: "at-risk", hours, reason: "behind" };
  return null;
}

/** Overdue first (the longest late first), then at-risk by time left. */
export function classify(tasks: readonly TaskRow[], nowIso: string,
  rules: DigestRules = DEFAULT_DIGEST_RULES): DigestItem[] {
  const now = Date.parse(nowIso);
  const out: DigestItem[] = [];
  for (const t of tasks) {
    const i = item(t, now, rules);
    if (i) out.push(i);
  }
  return out.sort((a, b) => a.kind === b.kind
    ? (a.kind === "overdue" ? b.hours - a.hours : a.hours - b.hours)
    : a.kind === "overdue" ? -1 : 1);
}

export function causeFor(i: DigestItem): Cause {
  const t = i.task;
  const late = i.kind === "overdue";
  return { rule: late ? "task-overdue" : "task-at-risk",
    agent: "project-manager",
    severity: late ? "critical" : "warn",
    key: `task/${t.id}/${i.reason}/${t.dueAt}`,
    subject: t.id, client: t.client,
    message: late
      ? `Task ${t.id} is ${i.hours} hours past its due time.`
      : `Task ${t.id} is at risk (${i.reason}), ${i.hours} hours `
        + `left, ${t.percentDone} percent done.` };
}
