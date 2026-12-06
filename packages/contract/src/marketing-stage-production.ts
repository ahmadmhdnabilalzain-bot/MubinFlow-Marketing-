import type { MarketingEntry } from "./marketing-entry";
import type { MarketingArtifactId } from "./marketing-org";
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

// Artifact ids that belong in this map:
// brand-guidelines, creative-direction, creative-brief, review-decision,
// copy-deliverable, design-deliverable, content-calendar, video-brief.
/** Artifact id -> its entry (schema, sections, header) for this stage. */
export const MARKETING_STAGE_PRODUCTION = {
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
} as const satisfies Partial<Record<MarketingArtifactId, MarketingEntry>>;
