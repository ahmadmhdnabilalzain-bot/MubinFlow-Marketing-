import type { MarketingEntry } from "./marketing-entry";
import type { MarketingArtifactId } from "./marketing-org";
import {
  MARKETING_STRATEGY_SECTIONS,
  MarketingStrategy,
} from "./marketing-art-marketing-strategy";

// Artifact ids that belong in this map:
// research-dossier, marketing-strategy, roadmap-90d, content-pillars,
// measurement-plan, budget-allocation.
/** Artifact id -> its entry (schema, sections, header) for this stage. */
export const MARKETING_STAGE_STRATEGY = {
  "marketing-strategy": {
    schema: MarketingStrategy,
    sections: MARKETING_STRATEGY_SECTIONS,
    header: [],
  },
} as const satisfies Partial<Record<MarketingArtifactId, MarketingEntry>>;
