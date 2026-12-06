import type { z } from "zod";
import {
  MARKETING_ASSESSMENT_HEADER,
  MARKETING_ASSESSMENT_SECTIONS,
  marketingAssessment,
} from "./marketing-assessment";

/** The whole social assessment: frame and body. */
export const MarketingAssessmentSocial = marketingAssessment("assessment-social");
export type MarketingAssessmentSocial = z.infer<typeof MarketingAssessmentSocial>;

export const MARKETING_ASSESSMENT_SOCIAL_SECTIONS =
  MARKETING_ASSESSMENT_SECTIONS;
export const MARKETING_ASSESSMENT_SOCIAL_HEADER = MARKETING_ASSESSMENT_HEADER;
