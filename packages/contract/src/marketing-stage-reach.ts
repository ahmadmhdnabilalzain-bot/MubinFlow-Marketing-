import type { MarketingEntry } from "./marketing-entry";
import type { MarketingArtifactId } from "./marketing-org";

// Artifact ids that belong in this map:
// community-rules, publishing-log, engagement-log, seo-audit, keyword-map,
// seo-change-set.
/** Artifact id -> its entry (schema, sections, header) for this stage. */
export const MARKETING_STAGE_REACH = {
} as const satisfies Partial<Record<MarketingArtifactId, MarketingEntry>>;
