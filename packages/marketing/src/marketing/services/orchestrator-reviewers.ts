// Who must review a document: every reviewer of its row that is in
// scope, and the Arabic editor whenever the document carries Arabic.
import { MARKETING_ARTIFACTS } from "@payroll/contract";
import type {
  MarketingAgentId, MarketingArtifactId, MarketingServiceId,
} from "@payroll/contract";
import { marketingServiceOf } from "@payroll/engine/marketing";

/** The language editor, who reviews only a document that carries Arabic. */
export const MARKETING_ARABIC_EDITOR: MarketingAgentId = "arabic-editor";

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

/** The reviewers a document of this row needs, in the row's order. */
export function marketingRequiredReviewers(
  reviewers: readonly MarketingAgentId[],
  scope: readonly MarketingServiceId[], carriesArabic: boolean,
): MarketingAgentId[] {
  return reviewers.filter((r) => r === MARKETING_ARABIC_EDITOR
    ? carriesArabic : marketingReviewerInScope(r, scope));
}

/** The one list the engine is asked with: with or without the editor. */
export function marketingAskedReviewers(
  scope: readonly MarketingServiceId[], withEditor: boolean,
): MarketingAgentId[] {
  const all = new Set(MARKETING_ARTIFACTS.flatMap((a) => a.reviewers));
  return [...all].filter((r) => r === MARKETING_ARABIC_EDITOR
    ? withEditor : marketingReviewerInScope(r, scope));
}
