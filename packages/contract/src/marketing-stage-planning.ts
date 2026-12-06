import type { MarketingEntry } from "./marketing-entry";
import type { MarketingArtifactId } from "./marketing-org";

// Artifact ids that belong in this map:
// project-plan, status-report, task-log, work-request, change-order.
/** Artifact id -> its entry (schema, sections, header) for this stage. */
export const MARKETING_STAGE_PLANNING = {
} as const satisfies Partial<Record<MarketingArtifactId, MarketingEntry>>;
