// The full score sheet a stand-in reviewer gives: every rubric line.
import { marketingRubricOf } from "@payroll/contract";
import { marketingDraftJudge } from "../../src/marketing/draft-judge";
import { DAY0 } from "./helpers";

export const marks = (artifact: string) => marketingRubricOf(artifact)
  .map((l) => ({ line: l.line, score: 9 }));

/** The judge's scored pass a signer-less client document needs. */
export const judged = (artifact: string, maker: string) => {
  const by = marketingDraftJudge(artifact, maker);
  return by === null ? [] : [{ by, verdict: "agree" as const,
    date: DAY0, scores: marks(artifact) }];
};
