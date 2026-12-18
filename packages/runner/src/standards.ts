// The first message of a task, with the judge's standards (LEDGER 4oi):
// every maker's and reviewer's task on a judged piece carries the same
// block the judge's own task carries, built in one place.
import { marketingVisualKindOf, type MarketingTask } from "@payroll/contract";
import { marketingStandardsFor } from "@payroll/marketing/marketing";
import { buildTaskMessage } from "./prompt";

/** The standards of the task's piece, ready to add to its message;
 * empty for a piece the judge does not score. */
export function standardsPreload(root: string, t: MarketingTask): string {
  const kind = marketingVisualKindOf(t.artifact);
  return kind === null ? ""
    : `\n\n${marketingStandardsFor(kind, root, false, t.sector)}\n`;
}

/** The task's first message: the task, the step's rules, and the
 * standards where the piece is judged. */
export function buildFirstMessage(root: string, t: MarketingTask,
  preload: string): string {
  return buildTaskMessage(t, preload + standardsPreload(root, t));
}
