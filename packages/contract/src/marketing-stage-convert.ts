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
import {
  MARKETING_EMAIL_CAMPAIGN_SECTIONS,
  MarketingEmailCampaign,
} from "./marketing-art-email-campaign";
import {
  MARKETING_PAID_MEDIA_PLAN_SECTIONS,
  MarketingPaidMediaPlan,
} from "./marketing-art-paid-media-plan";
import {
  MARKETING_CAMPAIGN_BUILD_SECTIONS,
  MarketingCampaignBuild,
} from "./marketing-art-campaign-build";
import {
  MARKETING_LIFECYCLE_MAP_SECTIONS,
  MarketingLifecycleMap,
} from "./marketing-art-lifecycle-map";

// Artifact ids that belong in this map:
// paid-media-plan, campaign-build, cro-audit, experiment-plan,
// landing-page-spec, landing-page-build, qa-report, lifecycle-map,
// email-campaign.
/** Artifact id -> its entry (schema, sections, header) for this stage. */
import {
  MARKETING_WEBSITE_BUILD_HEADER,
  MARKETING_WEBSITE_BUILD_SECTIONS,
  MarketingWebsiteBuild,
} from "./marketing-art-website-build";
import {
  MARKETING_WEBSITE_LAUNCH_HEADER,
  MARKETING_WEBSITE_LAUNCH_SECTIONS,
  MarketingWebsiteLaunch,
} from "./marketing-art-website-launch";

export const MARKETING_STAGE_CONVERT = {
  "lifecycle-map": {
    schema: MarketingLifecycleMap,
    sections: MARKETING_LIFECYCLE_MAP_SECTIONS,
    header: [],
  },
  "campaign-build": {
    schema: MarketingCampaignBuild,
    sections: MARKETING_CAMPAIGN_BUILD_SECTIONS,
    header: [],
  },
  "paid-media-plan": {
    schema: MarketingPaidMediaPlan,
    sections: MARKETING_PAID_MEDIA_PLAN_SECTIONS,
    header: [],
  },
  "email-campaign": {
    schema: MarketingEmailCampaign,
    sections: MARKETING_EMAIL_CAMPAIGN_SECTIONS,
    header: [],
  },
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
  "website-build": {
    schema: MarketingWebsiteBuild,
    sections: MARKETING_WEBSITE_BUILD_SECTIONS,
    header: MARKETING_WEBSITE_BUILD_HEADER,
  },
  "website-launch": {
    schema: MarketingWebsiteLaunch,
    sections: MARKETING_WEBSITE_LAUNCH_SECTIONS,
    header: MARKETING_WEBSITE_LAUNCH_HEADER,
  },
} as const satisfies Partial<Record<MarketingArtifactId, MarketingEntry>>;
