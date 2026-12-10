// The project manager's digest: tasks as data. Like the rest of the
// watch, a task row carries ids, states, times and counts only, never
// a client's words (no titles, no notes). The task list is read
// through a port that the project-manager service supplies.

export type TaskState = "todo" | "doing" | "blocked" | "done";

export type TaskRow = {
  id: string; client: string; owner: string | null; state: TaskState;
  /** When the task is due. */
  dueAt: string;
  /** Work done so far, 0 to 100. */
  percentDone: number;
  /** A short code for what blocks it, when blocked. */
  blockedBy: string | null;
};

export type TaskAnswer =
  | { ok: true; tasks: TaskRow[] }
  | { ok: false; code: "not-connected" | "unavailable";
    message: string };

export interface TaskPort {
  read(now: string): Promise<TaskAnswer>;
}

export type DigestRiskKind = "overdue" | "at-risk";

export type DigestItem = {
  task: TaskRow; kind: DigestRiskKind;
  /** Whole hours late (overdue) or left (at-risk), never negative. */
  hours: number;
  /** Why it is at risk: a short code. */
  reason: "overdue" | "blocked" | "behind";
};

export type DigestRules = {
  /** A task due within this many hours can be at risk. */
  riskWindowHours: number;
  /** Below this percent done inside the window, a task is behind. */
  minPercentInWindow: number;
};

export const DEFAULT_DIGEST_RULES: DigestRules = {
  riskWindowHours: 48, minPercentInWindow: 50 };
