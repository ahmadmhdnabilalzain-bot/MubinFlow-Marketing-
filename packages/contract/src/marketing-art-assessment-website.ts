import type { z } from "zod";
import {
  MARKETING_ASSESSMENT_HEADER,
  MARKETING_ASSESSMENT_SECTIONS,
  marketingAssessment,
} from "./marketing-assessment";

/** The whole website assessment: frame and body. */
export const MarketingAssessmentWebsite = marketingAssessment("assessment-website");
export type MarketingAssessmentWebsite = z.infer<typeof MarketingAssessmentWebsite>;

export const MARKETING_ASSESSMENT_WEBSITE_SECTIONS =
  MARKETING_ASSESSMENT_SECTIONS;
export const MARKETING_ASSESSMENT_WEBSITE_HEADER = MARKETING_ASSESSMENT_HEADER;
