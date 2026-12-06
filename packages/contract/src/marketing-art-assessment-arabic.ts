import type { z } from "zod";
import {
  MARKETING_ASSESSMENT_HEADER as HEADER,
  MARKETING_ASSESSMENT_SECTIONS as SECTIONS,
  marketingAssessment,
} from "./marketing-assessment";

/** The whole arabic assessment: frame and body. */
export const MarketingAssessmentArabic =
  marketingAssessment("assessment-arabic");
export type MarketingAssessmentArabic =
  z.infer<typeof MarketingAssessmentArabic>;

export const MARKETING_ASSESSMENT_ARABIC_SECTIONS =
  SECTIONS;
export const MARKETING_ASSESSMENT_ARABIC_HEADER =
  HEADER;
