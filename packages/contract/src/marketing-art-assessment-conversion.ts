import type { z } from "zod";
import {
  MARKETING_ASSESSMENT_HEADER,
  MARKETING_ASSESSMENT_SECTIONS,
  marketingAssessment,
} from "./marketing-assessment";

/** The whole conversion assessment: frame and body. */
export const MarketingAssessmentConversion = marketingAssessment("assessment-conversion");
export type MarketingAssessmentConversion = z.infer<typeof MarketingAssessmentConversion>;

export const MARKETING_ASSESSMENT_CONVERSION_SECTIONS =
  MARKETING_ASSESSMENT_SECTIONS;
export const MARKETING_ASSESSMENT_CONVERSION_HEADER = MARKETING_ASSESSMENT_HEADER;
