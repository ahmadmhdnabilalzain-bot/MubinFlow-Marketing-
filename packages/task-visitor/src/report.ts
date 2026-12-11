import type { PanelResult } from "./types";

/** The panel's result as a short table a reviewer can read. */
export function table(r: PanelResult): string {
  const rows = r.visitors.map((v) => `| ${v.id} | ${v.passed ? "pass"
    : "fail"} | ${v.steps} | ${v.wrongTurns} | ${(v.ms / 1000).toFixed(1)}`
    + ` | ${v.stall ? `step ${v.stall.step}, ${v.stall.url}: `
      + v.stall.reason : "-"} |`);
  return [`${r.passed ? "PASSED" : "FAILED"}: ${r.passes} of ${r.n} `
    + `reached the goal (line ${r.passLine}); median ${r.medianSteps} `
    + `steps, ${(r.medianMs / 1000).toFixed(1)} s; ${r.wrongTurns} `
    + "wrong turns.", "",
  "| visitor | result | steps | wrong turns | seconds | stalled |",
  "|---|---|---|---|---|---|", ...rows].join("\n");
}
