import type { MarketingEntry } from "./marketing-entry";
import {
  MARKETING_EXPERIMENT_PLAN_HEADER,
  MARKETING_EXPERIMENT_PLAN_SECTIONS,
  MarketingExperimentPlan,
} from "./marketing-art-experiment-plan";
import {
  MARKETING_CRO_AUDIT_HEADER,
  MARKETING_CRO_AUDIT_SECTIONS,
  MarketingCroAudit,
} from "./marketing-art-cro-audit";
import {
  MARKETING_LANDING_PAGE_SPEC_HEADER,
  MARKETING_LANDING_PAGE_SPEC_SECTIONS,
  MarketingLandingPageSpec,
} from "./marketing-art-landing-page-spec";
import {
  MARKETING_LANDING_PAGE_BUILD_HEADER,
  MARKETING_LANDING_PAGE_BUILD_SECTIONS,
  MarketingLandingPageBuild,
} from "./marketing-art-landing-page-build";
import {
  MARKETING_QA_REPORT_HEADER,
  MARKETING_QA_REPORT_SECTIONS,
  MarketingQaReport,
} from "./marketing-art-qa-report";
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
  "cro-audit": {
    schema: MarketingCroAudit,
    sections: MARKETING_CRO_AUDIT_SECTIONS,
    header: MARKETING_CRO_AUDIT_HEADER,
  },
  "landing-page-spec": {
    schema: MarketingLandingPageSpec,
    sections: MARKETING_LANDING_PAGE_SPEC_SECTIONS,
    header: MARKETING_LANDING_PAGE_SPEC_HEADER,
  },
  "landing-page-build": {
    schema: MarketingLandingPageBuild,
    sections: MARKETING_LANDING_PAGE_BUILD_SECTIONS,
    header: MARKETING_LANDING_PAGE_BUILD_HEADER,
  },
  "qa-report": {
    schema: MarketingQaReport,
    sections: MARKETING_QA_REPORT_SECTIONS,
    header: MARKETING_QA_REPORT_HEADER,
  },
} as const satisfies Partial<Record<MarketingArtifactId, MarketingEntry>>;
