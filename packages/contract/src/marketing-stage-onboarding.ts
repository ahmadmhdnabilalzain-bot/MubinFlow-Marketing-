import {
  MARKETING_CLIENT_BRIEF_SECTIONS,
  MarketingClientBrief,
} from "./marketing-art-client-brief";

// Artifact ids that belong in this map:
// proposal, client-brief, access-checklist, onboarding-pack,
// resource-confirmation.
/** Artifact id -> whole-document schema, for this stage. */
export const MARKETING_STAGE_ONBOARDING = {
  "client-brief": MarketingClientBrief,
} as const;

/** Artifact id -> template heading -> body key, for this stage. */
export const MARKETING_SECTIONS_ONBOARDING = {
  "client-brief": MARKETING_CLIENT_BRIEF_SECTIONS,
} as const;
