import type { z } from "zod";
import {
  MARKETING_ASSESSMENT_HEADER as HEADER,
  MARKETING_ASSESSMENT_SECTIONS as SECTIONS,
  marketingAssessment,
} from "./marketing-assessment";

/** The whole lifecycle assessment: frame and body. */
export const MarketingAssessmentLifecycle =
  marketingAssessment("assessment-lifecycle");
export type MarketingAssessmentLifecycle =
  z.infer<typeof MarketingAssessmentLifecycle>;

export const MARKETING_ASSESSMENT_LIFECYCLE_SECTIONS =
  SECTIONS;
export const MARKETING_ASSESSMENT_LIFECYCLE_HEADER =
  HEADER;
