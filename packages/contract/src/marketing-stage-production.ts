import type { MarketingEntry } from "./marketing-entry";
import type { MarketingArtifactId } from "./marketing-org";
import {
  MarketingBrandGuidelines,
  MARKETING_BRAND_GUIDELINES_HEADER,
  MARKETING_BRAND_GUIDELINES_SECTIONS,
} from "./marketing-art-brand-guidelines";
import {
  MarketingCreativeDirection,
  MARKETING_CREATIVE_DIRECTION_HEADER,
  MARKETING_CREATIVE_DIRECTION_SECTIONS,
} from "./marketing-art-creative-direction";
import {
  MarketingCreativeBrief,
  MARKETING_CREATIVE_BRIEF_HEADER,
  MARKETING_CREATIVE_BRIEF_SECTIONS,
} from "./marketing-art-creative-brief";
import {
  MarketingReviewDecision,
  MARKETING_REVIEW_DECISION_HEADER,
  MARKETING_REVIEW_DECISION_SECTIONS,
} from "./marketing-art-review-decision";
import {
  MARKETING_COPY_DELIVERABLE_HEADER,
  MARKETING_COPY_DELIVERABLE_SECTIONS,
  MarketingCopyDeliverable,
} from "./marketing-art-copy-deliverable";
import {
  MARKETING_DESIGN_DELIVERABLE_HEADER,
  MARKETING_DESIGN_DELIVERABLE_SECTIONS,
  MarketingDesignDeliverable,
} from "./marketing-art-design-deliverable";
import {
  MARKETING_CONTENT_CALENDAR_HEADER,
  MARKETING_CONTENT_CALENDAR_SECTIONS,
  MarketingContentCalendar,
} from "./marketing-art-content-calendar";
import {
  MARKETING_VIDEO_BRIEF_HEADER,
  MARKETING_VIDEO_BRIEF_SECTIONS,
  MarketingVideoBrief,
} from "./marketing-art-video-brief";
import {
  MARKETING_PRODUCTION_PLAN_HEADER,
  MARKETING_PRODUCTION_PLAN_SECTIONS,
  MarketingProductionPlan,
} from "./marketing-art-production-plan";
import {
  MARKETING_VIDEO_DELIVERABLE_HEADER,
  MARKETING_VIDEO_DELIVERABLE_SECTIONS,
  MarketingVideoDeliverable,
} from "./marketing-art-video-deliverable";
import {
  MARKETING_GENERATION_PLAN_HEADER,
  MARKETING_GENERATION_PLAN_SECTIONS,
  MarketingGenerationPlan,
} from "./marketing-art-generation-plan";
import {
  MARKETING_ROUGH_CUT_HEADER,
  MARKETING_ROUGH_CUT_SECTIONS,
  MarketingRoughCut,
} from "./marketing-art-rough-cut";
import {
  MARKETING_GRADE_PASS_HEADER,
  MARKETING_GRADE_PASS_SECTIONS,
  MarketingGradePass,
} from "./marketing-art-grade-pass";
import {
  MARKETING_SOUND_PASS_HEADER,
  MARKETING_SOUND_PASS_SECTIONS,
  MarketingSoundPass,
} from "./marketing-art-sound-pass";
import {
  MARKETING_DISCLOSURE_RECORD_HEADER,
  MARKETING_DISCLOSURE_RECORD_SECTIONS,
  MarketingDisclosureRecord,
} from "./marketing-art-disclosure-record";
import {
  MARKETING_COMPOSITE_PASS_HEADER,
  MARKETING_COMPOSITE_PASS_SECTIONS,
  MarketingCompositePass,
} from "./marketing-art-composite-pass";

import {
  MARKETING_BUSINESS_KIT_HEADER,
  MARKETING_BUSINESS_KIT_SECTIONS,
  MarketingBusinessKit,
} from "./marketing-art-business-kit";
import {
  MARKETING_LOGO_ROUTES_HEADER,
  MARKETING_LOGO_ROUTES_SECTIONS,
  MarketingLogoRoutes,
} from "./marketing-art-logo-routes";
// Artifact ids that belong in this map:
// brand-guidelines, creative-direction, creative-brief, review-decision,
// disclosure-record, copy-deliverable, design-deliverable,
// content-calendar, video-brief, production-plan, generation-plan,
// rough-cut, grade-pass, sound-pass, composite-pass, video-deliverable.
/** Artifact id -> its entry (schema, sections, header) for this stage. */
import {
  MARKETING_WEBSITE_CONCEPT_HEADER,
  MARKETING_WEBSITE_CONCEPT_SECTIONS,
  MarketingWebsiteConcept,
} from "./marketing-art-website-concept";
import {
  MARKETING_WEBSITE_CONCEPT_PICTURES_HEADER,
  MARKETING_WEBSITE_CONCEPT_PICTURES_SECTIONS,
  MarketingWebsiteConceptPictures,
} from "./marketing-art-website-concept-pictures";
import {
  MARKETING_WEBSITE_COPY_HEADER,
  MARKETING_WEBSITE_COPY_SECTIONS,
  MarketingWebsiteCopy,
} from "./marketing-art-website-copy";
import {
  MARKETING_CONCEPT_CARDS_HEADER,
  MARKETING_CONCEPT_CARDS_SECTIONS,
  MarketingConceptCardsDoc,
} from "./marketing-art-concept-cards";
import {
  MARKETING_CARD_PREVIEW_HEADER,
  MARKETING_CARD_PREVIEW_SECTIONS,
  MarketingCardPreview,
} from "./marketing-art-card-preview";
import {
  MARKETING_CONCEPT_PREVIEW_HEADER,
  MARKETING_CONCEPT_PREVIEW_SECTIONS,
  MarketingConceptPreview,
} from "./marketing-art-concept-preview";
import {
  MARKETING_WEBSITE_DESIGN_HEADER,
  MARKETING_WEBSITE_DESIGN_SECTIONS,
  MarketingWebsiteDesign,
} from "./marketing-art-website-design";
import {
  MARKETING_WEBSITE_MOTION_HEADER,
  MARKETING_WEBSITE_MOTION_SECTIONS,
  MarketingWebsiteMotion,
} from "./marketing-art-website-motion";
import {
  MARKETING_WEBSITE_MOTION_CHOICE_HEADER,
  MARKETING_WEBSITE_MOTION_CHOICE_SECTIONS,
  MarketingWebsiteMotionChoice,
} from "./marketing-art-website-motion-choice";
import {
  MARKETING_COUNCIL_RECORD_HEADER,
  MARKETING_COUNCIL_RECORD_SECTIONS,
  MarketingCouncilRecord,
} from "./marketing-art-council-record";
import {
  MARKETING_WEBSITE_VISUALS_HEADER,
  MARKETING_WEBSITE_VISUALS_SECTIONS,
  MarketingWebsiteVisuals,
} from "./marketing-art-website-visuals";

export const MARKETING_STAGE_PRODUCTION = {
  "business-kit": {
    schema: MarketingBusinessKit,
    sections: MARKETING_BUSINESS_KIT_SECTIONS,
    header: MARKETING_BUSINESS_KIT_HEADER,
  },
  "logo-routes": {
    schema: MarketingLogoRoutes,
    sections: MARKETING_LOGO_ROUTES_SECTIONS,
    header: MARKETING_LOGO_ROUTES_HEADER,
  },
  "brand-guidelines": {
    schema: MarketingBrandGuidelines,
    sections: MARKETING_BRAND_GUIDELINES_SECTIONS,
    header: MARKETING_BRAND_GUIDELINES_HEADER,
  },
  "creative-direction": {
    schema: MarketingCreativeDirection,
    sections: MARKETING_CREATIVE_DIRECTION_SECTIONS,
    header: MARKETING_CREATIVE_DIRECTION_HEADER,
  },
  "creative-brief": {
    schema: MarketingCreativeBrief,
    sections: MARKETING_CREATIVE_BRIEF_SECTIONS,
    header: MARKETING_CREATIVE_BRIEF_HEADER,
  },
  "review-decision": {
    schema: MarketingReviewDecision,
    sections: MARKETING_REVIEW_DECISION_SECTIONS,
    header: MARKETING_REVIEW_DECISION_HEADER,
  },
  "disclosure-record": {
    schema: MarketingDisclosureRecord,
    sections: MARKETING_DISCLOSURE_RECORD_SECTIONS,
    header: MARKETING_DISCLOSURE_RECORD_HEADER,
  },
  "copy-deliverable": {
    schema: MarketingCopyDeliverable,
    sections: MARKETING_COPY_DELIVERABLE_SECTIONS,
    header: MARKETING_COPY_DELIVERABLE_HEADER,
  },
  "design-deliverable": {
    schema: MarketingDesignDeliverable,
    sections: MARKETING_DESIGN_DELIVERABLE_SECTIONS,
    header: MARKETING_DESIGN_DELIVERABLE_HEADER,
  },
  "content-calendar": {
    schema: MarketingContentCalendar,
    sections: MARKETING_CONTENT_CALENDAR_SECTIONS,
    header: MARKETING_CONTENT_CALENDAR_HEADER,
  },
  "video-brief": {
    schema: MarketingVideoBrief,
    sections: MARKETING_VIDEO_BRIEF_SECTIONS,
    header: MARKETING_VIDEO_BRIEF_HEADER,
  },
  "production-plan": {
    schema: MarketingProductionPlan,
    sections: MARKETING_PRODUCTION_PLAN_SECTIONS,
    header: MARKETING_PRODUCTION_PLAN_HEADER,
  },
  "generation-plan": {
    schema: MarketingGenerationPlan,
    sections: MARKETING_GENERATION_PLAN_SECTIONS,
    header: MARKETING_GENERATION_PLAN_HEADER,
  },
  "rough-cut": {
    schema: MarketingRoughCut,
    sections: MARKETING_ROUGH_CUT_SECTIONS,
    header: MARKETING_ROUGH_CUT_HEADER,
  },
  "grade-pass": {
    schema: MarketingGradePass,
    sections: MARKETING_GRADE_PASS_SECTIONS,
    header: MARKETING_GRADE_PASS_HEADER,
  },
  "sound-pass": {
    schema: MarketingSoundPass,
    sections: MARKETING_SOUND_PASS_SECTIONS,
    header: MARKETING_SOUND_PASS_HEADER,
  },
  "composite-pass": {
    schema: MarketingCompositePass,
    sections: MARKETING_COMPOSITE_PASS_SECTIONS,
    header: MARKETING_COMPOSITE_PASS_HEADER,
  },
  "video-deliverable": {
    schema: MarketingVideoDeliverable,
    sections: MARKETING_VIDEO_DELIVERABLE_SECTIONS,
    header: MARKETING_VIDEO_DELIVERABLE_HEADER,
  },
  "concept-cards": {
    schema: MarketingConceptCardsDoc,
    sections: MARKETING_CONCEPT_CARDS_SECTIONS,
    header: MARKETING_CONCEPT_CARDS_HEADER,
  },
  "card-preview": {
    schema: MarketingCardPreview,
    sections: MARKETING_CARD_PREVIEW_SECTIONS,
    header: MARKETING_CARD_PREVIEW_HEADER,
  },
  "concept-preview": {
    schema: MarketingConceptPreview,
    sections: MARKETING_CONCEPT_PREVIEW_SECTIONS,
    header: MARKETING_CONCEPT_PREVIEW_HEADER,
  },
  "website-concept": {
    schema: MarketingWebsiteConcept,
    sections: MARKETING_WEBSITE_CONCEPT_SECTIONS,
    header: MARKETING_WEBSITE_CONCEPT_HEADER,
  },
  "website-concept-pictures": {
    schema: MarketingWebsiteConceptPictures,
    sections: MARKETING_WEBSITE_CONCEPT_PICTURES_SECTIONS,
    header: MARKETING_WEBSITE_CONCEPT_PICTURES_HEADER,
  },
  "website-copy": {
    schema: MarketingWebsiteCopy,
    sections: MARKETING_WEBSITE_COPY_SECTIONS,
    header: MARKETING_WEBSITE_COPY_HEADER,
  },
  "website-visuals": {
    schema: MarketingWebsiteVisuals,
    sections: MARKETING_WEBSITE_VISUALS_SECTIONS,
    header: MARKETING_WEBSITE_VISUALS_HEADER,
  },
  "website-design": {
    schema: MarketingWebsiteDesign,
    sections: MARKETING_WEBSITE_DESIGN_SECTIONS,
    header: MARKETING_WEBSITE_DESIGN_HEADER,
  },
  "website-motion": {
    schema: MarketingWebsiteMotion,
    sections: MARKETING_WEBSITE_MOTION_SECTIONS,
    header: MARKETING_WEBSITE_MOTION_HEADER,
  },
  "website-motion-choice": {
    schema: MarketingWebsiteMotionChoice,
    sections: MARKETING_WEBSITE_MOTION_CHOICE_SECTIONS,
    header: MARKETING_WEBSITE_MOTION_CHOICE_HEADER,
  },
  "council-record": {
    schema: MarketingCouncilRecord,
    sections: MARKETING_COUNCIL_RECORD_SECTIONS,
    header: MARKETING_COUNCIL_RECORD_HEADER,
  },
} as const satisfies Partial<Record<MarketingArtifactId, MarketingEntry>>;
