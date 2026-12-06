import type { z } from "zod";
import {
  MARKETING_ASSESSMENT_HEADER as HEADER,
  MARKETING_ASSESSMENT_SECTIONS as SECTIONS,
  marketingAssessment,
} from "./marketing-assessment";

/** The whole website assessment: frame and body. */
export const MarketingAssessmentWebsite =
  marketingAssessment("assessment-website");
export type MarketingAssessmentWebsite =
  z.infer<typeof MarketingAssessmentWebsite>;

export const MARKETING_ASSESSMENT_WEBSITE_SECTIONS =
  SECTIONS;
export const MARKETING_ASSESSMENT_WEBSITE_HEADER =
  HEADER;
