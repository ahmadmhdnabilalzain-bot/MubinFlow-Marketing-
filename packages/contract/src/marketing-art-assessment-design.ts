import type { z } from "zod";
import {
  MARKETING_ASSESSMENT_HEADER as HEADER,
  MARKETING_ASSESSMENT_SECTIONS as SECTIONS,
  marketingAssessment,
} from "./marketing-assessment";

/** The whole design assessment: frame and body. */
export const MarketingAssessmentDesign =
  marketingAssessment("assessment-design");
export type MarketingAssessmentDesign =
  z.infer<typeof MarketingAssessmentDesign>;

export const MARKETING_ASSESSMENT_DESIGN_SECTIONS =
  SECTIONS;
export const MARKETING_ASSESSMENT_DESIGN_HEADER =
  HEADER;
