import type { MarketingEntry } from "./marketing-entry";
import type { MarketingArtifactId } from "./marketing-org";
import {
  MARKETING_CLIENT_BRIEF_SECTIONS,
  MarketingClientBrief,
} from "./marketing-art-client-brief";
import {
  MARKETING_ACCESS_CHECKLIST_HEADER,
  MARKETING_ACCESS_CHECKLIST_SECTIONS,
  MarketingAccessChecklist,
} from "./marketing-art-access-checklist";
import {
  MARKETING_ONBOARDING_PACK_HEADER,
  MARKETING_ONBOARDING_PACK_SECTIONS,
  MarketingOnboardingPack,
} from "./marketing-art-onboarding-pack";
import {
  MARKETING_ASSESSMENT_WEBSITE_HEADER,
  MARKETING_ASSESSMENT_WEBSITE_SECTIONS,
  MarketingAssessmentWebsite,
} from "./marketing-art-assessment-website";

import {
  MARKETING_LOGO_BRIEF_HEADER,
  MARKETING_LOGO_BRIEF_SECTIONS,
  MarketingLogoBrief,
} from "./marketing-art-logo-brief";
/** Artifact id -> its entry (schema, sections, header) for this stage. */
export const MARKETING_STAGE_ONBOARDING = {
  "logo-brief": {
    schema: MarketingLogoBrief,
    sections: MARKETING_LOGO_BRIEF_SECTIONS,
    header: MARKETING_LOGO_BRIEF_HEADER,
  },
  "access-checklist": {
    schema: MarketingAccessChecklist,
    sections: MARKETING_ACCESS_CHECKLIST_SECTIONS,
    header: MARKETING_ACCESS_CHECKLIST_HEADER,
  },
  "onboarding-pack": {
    schema: MarketingOnboardingPack,
    sections: MARKETING_ONBOARDING_PACK_SECTIONS,
    header: MARKETING_ONBOARDING_PACK_HEADER,
  },
  "assessment-website": {
    schema: MarketingAssessmentWebsite,
    sections: MARKETING_ASSESSMENT_WEBSITE_SECTIONS,
    header: MARKETING_ASSESSMENT_WEBSITE_HEADER,
  },
  "client-brief": {
    schema: MarketingClientBrief,
    sections: MARKETING_CLIENT_BRIEF_SECTIONS,
    header: ["sectorWords", "sector", "sectorNew", "positioning",
    "orderAnswers"],
  },
} as const satisfies Partial<Record<MarketingArtifactId, MarketingEntry>>;
