import type { z } from "zod";
import {
  MARKETING_ASSESSMENT_HEADER as HEADER,
  MARKETING_ASSESSMENT_SECTIONS as SECTIONS,
  marketingAssessment,
} from "./marketing-assessment";

/** The whole social assessment: frame and body. */
export const MarketingAssessmentSocial =
  marketingAssessment("assessment-social");
export type MarketingAssessmentSocial =
  z.infer<typeof MarketingAssessmentSocial>;

export const MARKETING_ASSESSMENT_SOCIAL_SECTIONS =
  SECTIONS;
export const MARKETING_ASSESSMENT_SOCIAL_HEADER =
  HEADER;
