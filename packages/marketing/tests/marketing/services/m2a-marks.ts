// The full score sheet a stand-in reviewer gives: every rubric line.
import { marketingRubricOf } from "@payroll/contract";

export const marks = (artifact: string) => marketingRubricOf(artifact)
  .map((l) => ({ line: l.line, score: 9 }));

/** The scored pass a signer-less update needs before it leaves draft. */
export const judgedUpdate = () => ({ reviews: [{
  by: "quality-reviewer", verdict: "agree", date: "2026-12-06",
  scores: marks("client-update") }, {
  by: "arabic-editor", verdict: "agree", date: "2026-12-06",
  scores: marks("client-update") }] });
