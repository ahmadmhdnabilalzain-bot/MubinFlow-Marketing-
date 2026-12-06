import type { MarketingEntry } from "./marketing-entry";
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
} as const satisfies Partial<Record<MarketingArtifactId, MarketingEntry>>;
