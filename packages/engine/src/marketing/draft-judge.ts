// What a client sees and no seat signs still needs one scored pass, by a
// seat that did not make it. The client's own yes stays the release.
import {
  marketingPassRefusal, type MarketingEnvelope,
} from "@payroll/contract";

export { marketingDraftJudge } from "@payroll/contract";

type Reviewed = Pick<MarketingEnvelope, "artifact" | "author" | "reviews">;

/** Whether a seat other than the maker passed this version by score. */
export const marketingScoredPass = (e: Reviewed): boolean =>
  e.reviews.some((r) => r.verdict === "agree" && r.by !== e.author
    && r.scores !== undefined
    && marketingPassRefusal(e.artifact, r.scores) === null);
