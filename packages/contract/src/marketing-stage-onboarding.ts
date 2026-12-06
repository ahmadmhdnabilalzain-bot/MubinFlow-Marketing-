import type { MarketingEntry } from "./marketing-entry";
import type { MarketingArtifactId } from "./marketing-org";
import {
  MARKETING_CLIENT_BRIEF_SECTIONS,
  MarketingClientBrief,
} from "./marketing-art-client-brief";

// Artifact ids that belong in this map:
// proposal, client-brief, access-checklist, onboarding-pack,
// resource-confirmation.
/** Artifact id -> its entry (schema, sections, header) for this stage. */
export const MARKETING_STAGE_ONBOARDING = {
  "client-brief": {
    schema: MarketingClientBrief,
    sections: MARKETING_CLIENT_BRIEF_SECTIONS,
    header: [],
  },
} as const satisfies Partial<Record<MarketingArtifactId, MarketingEntry>>;
