import type { z } from "zod";
import {
  MARKETING_ASSESSMENT_HEADER,
  MARKETING_ASSESSMENT_SECTIONS,
  marketingAssessment,
} from "./marketing-assessment";

/** The whole design assessment: frame and body. */
export const MarketingAssessmentDesign = marketingAssessment("assessment-design");
export type MarketingAssessmentDesign = z.infer<typeof MarketingAssessmentDesign>;

export const MARKETING_ASSESSMENT_DESIGN_SECTIONS =
  MARKETING_ASSESSMENT_SECTIONS;
export const MARKETING_ASSESSMENT_DESIGN_HEADER = MARKETING_ASSESSMENT_HEADER;
