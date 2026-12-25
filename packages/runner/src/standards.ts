// The first message of a task, with the judge's standards (LEDGER 4oi):
// every maker's and reviewer's task on a judged piece carries the same
// block the judge's own task carries, built in one place.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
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

/** The shape of the body of the task's document (`org/shapes/`, built
 * from the contract); empty for a task that submits none. */
export function shapePreload(root: string, t: MarketingTask): string {
  const file = path.join(root, "org", "shapes", `${t.artifact}.json`);
  return existsSync(file)
    ? `\n\n## The shape of the document you submit\n\n${
      readFileSync(file, "utf8")}` : "";
}

/** The task's first message: the task, the document's shape, and the
 * standards where the piece is judged. */
export function buildFirstMessage(root: string, t: MarketingTask): string {
  return buildTaskMessage(t, shapePreload(root, t)
    + standardsPreload(root, t));
}
