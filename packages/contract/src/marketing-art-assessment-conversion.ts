import type { z } from "zod";
import {
  MARKETING_ASSESSMENT_HEADER as HEADER,
  MARKETING_ASSESSMENT_SECTIONS as SECTIONS,
  marketingAssessment,
} from "./marketing-assessment";

/** The whole conversion assessment: frame and body. */
export const MarketingAssessmentConversion =
  marketingAssessment("assessment-conversion");
export type MarketingAssessmentConversion =
  z.infer<typeof MarketingAssessmentConversion>;

export const MARKETING_ASSESSMENT_CONVERSION_SECTIONS =
  SECTIONS;
export const MARKETING_ASSESSMENT_CONVERSION_HEADER =
  HEADER;
