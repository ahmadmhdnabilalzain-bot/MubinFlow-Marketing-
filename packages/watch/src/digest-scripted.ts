// A stand-in task port and a small day of tasks, for tests.
import type { TaskAnswer, TaskPort, TaskRow } from "./digest-types";

export function scriptedTasks(answer: TaskAnswer | (() => TaskAnswer)):
  TaskPort {
  return { read: async () => typeof answer === "function" ? answer()
    : answer };
}

const row = (id: string, o: Partial<TaskRow>): TaskRow => ({ id,
  client: "demo-bakery", owner: "owner-1", state: "doing",
  dueAt: "2026-12-10T12:00:00.000Z", percentDone: 80,
  blockedBy: null, ...o });

/** On 2026-12-10 at 09:00 UTC: one late, one blocked, one behind,
 * one on track, one done, one far off. */
export const tasksDay: TaskRow[] = [
  row("t-late", { dueAt: "2026-12-09T09:00:00.000Z", percentDone: 30 }),
  row("t-blocked", { state: "blocked", blockedBy: "awaiting-client",
    dueAt: "2026-12-11T09:00:00.000Z" }),
  row("t-behind", { dueAt: "2026-12-11T21:00:00.000Z",
    percentDone: 10 }),
  row("t-fine", { percentDone: 90 }),
  row("t-done", { state: "done", dueAt: "2026-12-01T09:00:00.000Z",
    percentDone: 100 }),
  row("t-far", { dueAt: "2026-12-30T09:00:00.000Z", percentDone: 0 }),
];
