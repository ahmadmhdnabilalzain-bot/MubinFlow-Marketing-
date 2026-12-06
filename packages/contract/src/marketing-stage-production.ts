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

// Artifact ids that belong in this map:
// brand-guidelines, creative-direction, creative-brief, review-decision,
// copy-deliverable, design-deliverable, content-calendar, video-brief,
// production-plan, video-deliverable.
/** Artifact id -> its entry (schema, sections, header) for this stage. */
export const MARKETING_STAGE_PRODUCTION = {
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
  "video-deliverable": {
    schema: MarketingVideoDeliverable,
    sections: MARKETING_VIDEO_DELIVERABLE_SECTIONS,
    header: MARKETING_VIDEO_DELIVERABLE_HEADER,
  },
} as const satisfies Partial<Record<MarketingArtifactId, MarketingEntry>>;
