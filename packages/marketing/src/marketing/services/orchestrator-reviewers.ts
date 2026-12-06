// Who must review a document: every reviewer of its row that is in
// scope. The Arabic editor is added by the engine, for any document
// that carries Arabic.
import {
  MARKETING_ARABIC_REVIEWER, MARKETING_ARTIFACTS,
} from "@payroll/contract";
import type {
  MarketingAgentId, MarketingArtifactId, MarketingServiceId,
} from "@payroll/contract";
import { marketingServiceOf } from "@payroll/engine/marketing";

// engine: missing. Which reviewers are "in scope" has no engine rule.
// Until it has, a reviewer is in scope when one document it produces
// is in scope, or when it produces none.
/** True when the agent produces something in scope, or nothing. */
export function marketingReviewerInScope(agent: MarketingAgentId,
  scope: readonly MarketingServiceId[]): boolean {
  const made = MARKETING_ARTIFACTS.filter((a) => a.producer === agent
    && a.inProduct);
  return made.length === 0 || made.some((a) => {
    const s = marketingServiceOf(a.id as MarketingArtifactId);
    return s !== undefined && scope.includes(s);
  });
}

/** The reviewers of a row that are in scope, in the row's order, the
 * Arabic editor left out: the engine asks for the editor when the
 * document carries Arabic, and for no one else. */
export function marketingRequiredReviewers(
  reviewers: readonly MarketingAgentId[],
  scope: readonly MarketingServiceId[],
): MarketingAgentId[] {
  return reviewers.filter((r) => r !== MARKETING_ARABIC_REVIEWER
    && marketingReviewerInScope(r, scope));
}
