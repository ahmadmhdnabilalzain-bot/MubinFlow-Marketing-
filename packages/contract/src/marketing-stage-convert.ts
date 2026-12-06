import type { MarketingEntry } from "./marketing-entry";
import {
  MARKETING_EXPERIMENT_PLAN_HEADER,
  MARKETING_EXPERIMENT_PLAN_SECTIONS,
  MarketingExperimentPlan,
} from "./marketing-art-experiment-plan";
import type { MarketingArtifactId } from "./marketing-org";

// Artifact ids that belong in this map:
// paid-media-plan, campaign-build, cro-audit, experiment-plan,
// landing-page-spec, landing-page-build, qa-report, lifecycle-map,
// email-campaign.
/** Artifact id -> its entry (schema, sections, header) for this stage. */
export const MARKETING_STAGE_CONVERT = {
  "experiment-plan": {
    schema: MarketingExperimentPlan,
    sections: MARKETING_EXPERIMENT_PLAN_SECTIONS,
    header: MARKETING_EXPERIMENT_PLAN_HEADER,
  },
} as const satisfies Partial<Record<MarketingArtifactId, MarketingEntry>>;
