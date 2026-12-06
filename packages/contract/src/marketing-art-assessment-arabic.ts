import type { z } from "zod";
import {
  MARKETING_ASSESSMENT_HEADER,
  MARKETING_ASSESSMENT_SECTIONS,
  marketingAssessment,
} from "./marketing-assessment";

/** The whole arabic assessment: frame and body. */
export const MarketingAssessmentArabic = marketingAssessment("assessment-arabic");
export type MarketingAssessmentArabic = z.infer<typeof MarketingAssessmentArabic>;

export const MARKETING_ASSESSMENT_ARABIC_SECTIONS =
  MARKETING_ASSESSMENT_SECTIONS;
export const MARKETING_ASSESSMENT_ARABIC_HEADER = MARKETING_ASSESSMENT_HEADER;
