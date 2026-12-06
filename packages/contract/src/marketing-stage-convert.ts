import type { MarketingEntry } from "./marketing-entry";
import type { MarketingArtifactId } from "./marketing-org";

// Artifact ids that belong in this map:
// paid-media-plan, campaign-build, cro-audit, experiment-plan,
// landing-page-spec, landing-page-build, qa-report, lifecycle-map,
// email-campaign.
/** Artifact id -> its entry (schema, sections, header) for this stage. */
export const MARKETING_STAGE_CONVERT = {
} as const satisfies Partial<Record<MarketingArtifactId, MarketingEntry>>;
