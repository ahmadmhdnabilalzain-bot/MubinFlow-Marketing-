// The words a talk turn's run ended with, as its run keeps them: a seat
// that answers in words alone filed nothing, and is shown them again.
import type { MarketingTask } from "@payroll/contract";
import { scrubText } from "./scrub";

const BARRED = new RegExp("[\\u0000-\\u0008\\u000b-\\u001f"
  + "\\u007f-\\u009f\\u202a-\\u202e\\u2066-\\u2069]", "g");

export function saidOf(task: MarketingTask, words: string):
  { saidData?: string } {
  if (task.artifact !== "consult" && task.artifact !== "escalation") {
    return {};
  }
  const said = scrubText(words).replace(BARRED, "").trim().slice(0, 2000);
  return said ? { saidData: said } : {};
}
