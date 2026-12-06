import type { z } from "zod";
import {
  MARKETING_ASSESSMENT_HEADER,
  MARKETING_ASSESSMENT_SECTIONS,
  marketingAssessment,
} from "./marketing-assessment";

/** The whole lifecycle assessment: frame and body. */
export const MarketingAssessmentLifecycle = marketingAssessment("assessment-lifecycle");
export type MarketingAssessmentLifecycle = z.infer<typeof MarketingAssessmentLifecycle>;

export const MARKETING_ASSESSMENT_LIFECYCLE_SECTIONS =
  MARKETING_ASSESSMENT_SECTIONS;
export const MARKETING_ASSESSMENT_LIFECYCLE_HEADER = MARKETING_ASSESSMENT_HEADER;
