import type { MarketingEntry } from "./marketing-entry";
import type { MarketingArtifactId } from "./marketing-org";

// Artifact ids that belong in this map:
// brand-guidelines, creative-direction, creative-brief, review-decision,
// copy-deliverable, design-deliverable, content-calendar, video-brief.
/** Artifact id -> its entry (schema, sections, header) for this stage. */
export const MARKETING_STAGE_PRODUCTION = {
} as const satisfies Partial<Record<MarketingArtifactId, MarketingEntry>>;
