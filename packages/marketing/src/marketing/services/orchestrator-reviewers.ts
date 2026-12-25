// Who must review a document: every reviewer of its row that is in
// scope; the Arabic editor only when its row lists it and the document
// carries Arabic.
import { MARKETING_ARTIFACTS } from "@payroll/contract";
import type {
  MarketingAgentId, MarketingArtifactId, MarketingServiceId,
} from "@payroll/contract";
import {
  marketingReviewersNotAsked, marketingServiceOf,
} from "@payroll/engine/marketing";

/** The language editor, who reviews only a document that carries Arabic. */
export const MARKETING_ARABIC_EDITOR: MarketingAgentId = "arabic-editor";
/** The second reader of Arabic; like the editor, asked only when the
 * document carries Arabic. It is on no row's list today. */
export const MARKETING_GULF_READER: MarketingAgentId = "gulf-reader";
const ARABIC_ONLY: readonly MarketingAgentId[] = [
  MARKETING_ARABIC_EDITOR, MARKETING_GULF_READER];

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
  notAsked: readonly string[] = [],
): MarketingAgentId[] {
  return reviewers.filter((r) => !notAsked.includes(r)).filter((r) =>
    ARABIC_ONLY.includes(r)
    ? carriesArabic : marketingReviewerInScope(r, scope));
}

/** The one list the engine is asked with. The editor is on it; the
 * engine asks for it only where the row lists it and Arabic is carried. */
export function marketingAskedReviewers(
  scope: readonly MarketingServiceId[],
): MarketingAgentId[] {
  const all = new Set(MARKETING_ARTIFACTS.flatMap((a) => a.reviewers));
  return [...all].filter((r) => ARABIC_ONLY.includes(r)
    || marketingReviewerInScope(r, scope));
}

/** Every reviewer of an onboarding document's row, or null for any
 * other document. An onboarding paper is made before the client's scope
 * is settled and is read by the whole agency, so no scope excuses a
 * reviewer of it: the social media manager reads the win plan of a client with
 * no social account yet. */
export function marketingOnboardingReviewers(artifact: string):
  readonly MarketingAgentId[] | null {
  const row = MARKETING_ARTIFACTS.find((a) => a.id === artifact);
  return row !== undefined && row.stage === "onboarding"
    ? row.reviewers as readonly MarketingAgentId[] : null;
}
