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
  MARKETING_ASSESSMENT_SOCIAL_HEADER,
  MARKETING_ASSESSMENT_SOCIAL_SECTIONS,
  MarketingAssessmentSocial,
} from "./marketing-art-assessment-social";
import {
  MARKETING_ASSESSMENT_COPY_HEADER,
  MARKETING_ASSESSMENT_COPY_SECTIONS,
  MarketingAssessmentCopy,
} from "./marketing-art-assessment-copy";
import {
  MARKETING_ASSESSMENT_DESIGN_HEADER,
  MARKETING_ASSESSMENT_DESIGN_SECTIONS,
  MarketingAssessmentDesign,
} from "./marketing-art-assessment-design";
import {
  MARKETING_ASSESSMENT_ARABIC_HEADER,
  MARKETING_ASSESSMENT_ARABIC_SECTIONS,
  MarketingAssessmentArabic,
} from "./marketing-art-assessment-arabic";
import {
  MARKETING_ASSESSMENT_SEARCH_HEADER,
  MARKETING_ASSESSMENT_SEARCH_SECTIONS,
  MarketingAssessmentSearch,
} from "./marketing-art-assessment-search";
import {
  MARKETING_ASSESSMENT_PAID_HEADER,
  MARKETING_ASSESSMENT_PAID_SECTIONS,
  MarketingAssessmentPaid,
} from "./marketing-art-assessment-paid";
import {
  MARKETING_ASSESSMENT_WEBSITE_HEADER,
  MARKETING_ASSESSMENT_WEBSITE_SECTIONS,
  MarketingAssessmentWebsite,
} from "./marketing-art-assessment-website";
import {
  MARKETING_AGENCY_RECOMMENDATION_HEADER,
  MARKETING_AGENCY_RECOMMENDATION_SECTIONS,
  MarketingAgencyRecommendation,
} from "./marketing-art-agency-recommendation";
import {
  MARKETING_WIN_PLAN_HEADER,
  MARKETING_WIN_PLAN_SECTIONS,
  MarketingWinPlan,
} from "./marketing-art-win-plan";

import {
  MARKETING_LOGO_BRIEF_HEADER,
  MARKETING_LOGO_BRIEF_SECTIONS,
  MarketingLogoBrief,
} from "./marketing-art-logo-brief";
// Artifact ids that belong in this map:
// proposal-draft, proposal, security-questionnaire-answers, client-brief,
// access-checklist, onboarding-pack,
// resource-confirmation, cost-model, the seven assessments and
// the agency recommendation.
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
  "assessment-social": {
    schema: MarketingAssessmentSocial,
    sections: MARKETING_ASSESSMENT_SOCIAL_SECTIONS,
    header: MARKETING_ASSESSMENT_SOCIAL_HEADER,
  },
  "assessment-copy": {
    schema: MarketingAssessmentCopy,
    sections: MARKETING_ASSESSMENT_COPY_SECTIONS,
    header: MARKETING_ASSESSMENT_COPY_HEADER,
  },
  "assessment-design": {
    schema: MarketingAssessmentDesign,
    sections: MARKETING_ASSESSMENT_DESIGN_SECTIONS,
    header: MARKETING_ASSESSMENT_DESIGN_HEADER,
  },
  "assessment-arabic": {
    schema: MarketingAssessmentArabic,
    sections: MARKETING_ASSESSMENT_ARABIC_SECTIONS,
    header: MARKETING_ASSESSMENT_ARABIC_HEADER,
  },
  "assessment-search": {
    schema: MarketingAssessmentSearch,
    sections: MARKETING_ASSESSMENT_SEARCH_SECTIONS,
    header: MARKETING_ASSESSMENT_SEARCH_HEADER,
  },
  "assessment-paid": {
    schema: MarketingAssessmentPaid,
    sections: MARKETING_ASSESSMENT_PAID_SECTIONS,
    header: MARKETING_ASSESSMENT_PAID_HEADER,
  },
  "assessment-website": {
    schema: MarketingAssessmentWebsite,
    sections: MARKETING_ASSESSMENT_WEBSITE_SECTIONS,
    header: MARKETING_ASSESSMENT_WEBSITE_HEADER,
  },
  "win-plan": {
    schema: MarketingWinPlan,
    sections: MARKETING_WIN_PLAN_SECTIONS,
    header: MARKETING_WIN_PLAN_HEADER,
  },
  "agency-recommendation": {
    schema: MarketingAgencyRecommendation,
    sections: MARKETING_AGENCY_RECOMMENDATION_SECTIONS,
    header: MARKETING_AGENCY_RECOMMENDATION_HEADER,
  },
  "client-brief": {
    schema: MarketingClientBrief,
    sections: MARKETING_CLIENT_BRIEF_SECTIONS,
    header: ["sectorWords", "sector", "sectorNew", "positioning"],
  },
} as const satisfies Partial<Record<MarketingArtifactId, MarketingEntry>>;
