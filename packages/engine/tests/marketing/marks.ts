// The full score sheet a stand-in reviewer gives: every rubric line.
import { marketingRubricOf } from "@payroll/contract";

export const marks = (artifact: string) => marketingRubricOf(artifact)
  .map((l) => ({ line: l.line, score: 9 }));
