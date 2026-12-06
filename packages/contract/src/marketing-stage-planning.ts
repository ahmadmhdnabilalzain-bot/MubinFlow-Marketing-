import type { MarketingEntry } from "./marketing-entry";
import type { MarketingArtifactId } from "./marketing-org";
import {
  MARKETING_CHANGE_ORDER_SECTIONS,
  MarketingChangeOrder,
} from "./marketing-art-change-order";

// Artifact ids that belong in this map:
// project-plan, status-report, task-log, work-request, change-order.
/** Artifact id -> its entry (schema, sections, header) for this stage. */
export const MARKETING_STAGE_PLANNING = {
  "change-order": {
    schema: MarketingChangeOrder,
    sections: MARKETING_CHANGE_ORDER_SECTIONS,
    header: [],
  },
} as const satisfies Partial<Record<MarketingArtifactId, MarketingEntry>>;
