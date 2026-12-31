// The dry run in words, one line per change, so a person reads every
// change before anything is approved. Nothing here sends.
import type { DryRun } from "./gads-build";

export function printDryRun(d: DryRun): string {
  if (!d.ready) {
    return ["NOT READY. Nothing was changed. Fix these first:",
      ...d.problems.map((x) => `  - ${x}`)].join("\n");
  }
  const n = d.changes.length;
  return [`DRY RUN: ${n} changes, none sent. Campaign and ads start `
    + "paused.", ...d.changes.map((c) => `${String(c.step)
    .padStart(3, " ")}. [${c.kind}] ${c.summary}`),
  "To apply, a separately approved writer must send these; this "
    + "connector only reads."].join("\n");
}
