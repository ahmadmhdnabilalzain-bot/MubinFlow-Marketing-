import { z } from "zod";
import { text } from "./primitives";
import {
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import {
  MarketingProposalApproach,
  MarketingProposalAssumptions,
  MarketingProposalDeliverable,
  MarketingProposalSituation,
  MarketingProposalTimeline,
} from "./marketing-art-proposal";

/** Scope only: no fee, no price, no money figure of any kind. The
 * costed proposal that goes to the client comes after the cost
 * model and holds the fees. */
const DraftScope = marketingSection({
  deliverables: marketingTable(MarketingProposalDeliverable, { min: 1 }),
  diagnostic: z.union([
    z.strictObject({ scope: text(1, 300) }),
    z.strictObject({ notApplicable: text(1, 300) }),
  ]),
  languages: z.strictObject({
    spoken: z.array(text(1, 80)).min(1),
    arabicChecker: text(1, 200),
  }),
});

/** The body of a proposal draft: scope, with no prices or figures. */
export const MarketingProposalDraftBody = z.strictObject({
  situation: MarketingProposalSituation.omit({ valueCheck: true }),
  approach: MarketingProposalApproach,
  scopeOfWork: DraftScope,
  assumptions: MarketingProposalAssumptions,
  exclusions: marketingSection({
    items: z.array(text(1, 200)).min(1),
  }),
  timeline: MarketingProposalTimeline,
});
export type MarketingProposalDraftBody =
  z.infer<typeof MarketingProposalDraftBody>;

/** The whole proposal draft: frame and body. */
export const MarketingProposalDraft =
  marketingArtifact("proposal-draft", MarketingProposalDraftBody);
export type MarketingProposalDraft = z.infer<typeof MarketingProposalDraft>;

/** Template heading -> body key. */
export const MARKETING_PROPOSAL_DRAFT_SECTIONS = {
  "Situation": "situation",
  "Approach": "approach",
  "Scope of work": "scopeOfWork",
  "Assumptions": "assumptions",
  "Exclusions": "exclusions",
  "Timeline": "timeline",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_PROPOSAL_DRAFT_HEADER = [] as const;
