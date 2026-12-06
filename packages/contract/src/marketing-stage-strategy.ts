import {
  MARKETING_STRATEGY_SECTIONS,
  MarketingStrategy,
} from "./marketing-art-marketing-strategy";

// Artifact ids that belong in this map:
// research-dossier, marketing-strategy, roadmap-90d, content-pillars,
// measurement-plan, budget-allocation.
/** Artifact id -> whole-document schema, for this stage. */
export const MARKETING_STAGE_STRATEGY = {
  "marketing-strategy": MarketingStrategy,
} as const;

/** Artifact id -> template heading -> body key, for this stage. */
export const MARKETING_SECTIONS_STRATEGY = {
  "marketing-strategy": MARKETING_STRATEGY_SECTIONS,
} as const;
