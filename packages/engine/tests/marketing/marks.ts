// The full score sheet a stand-in reviewer gives: every rubric line.
import {
  MARKETING_ARTIFACTS, marketingRubricOf, type MarketingAgentId,
} from "@payroll/contract";
import { marketingDraftJudge } from "../../src/marketing/draft-judge";
import { DAY0 } from "./helpers";

export const marks = (artifact: string) => marketingRubricOf(artifact)
  .map((l) => ({ line: l.line, score: 9 }));

/** The scored passes a signer-less client document needs: the judge's and
 * one from every reviewer its row lists. */
export const judged = (artifact: string, maker: string) => {
  const by = marketingDraftJudge(artifact, maker);
  if (by === null) return [];
  const listed = MARKETING_ARTIFACTS.find((a) => a.id === artifact)!
    .reviewers.filter((r) => r !== maker);
  return [...new Set<string>([by, ...listed])].map((seat) => ({
    by: seat as MarketingAgentId, verdict: "agree" as const, date: DAY0,
    scores: marks(artifact) }));
};
