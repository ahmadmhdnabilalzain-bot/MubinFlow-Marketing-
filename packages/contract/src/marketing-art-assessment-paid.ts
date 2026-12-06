import type { z } from "zod";
import {
  MARKETING_ASSESSMENT_HEADER,
  MARKETING_ASSESSMENT_SECTIONS,
  marketingAssessment,
} from "./marketing-assessment";

/** The whole paid assessment: frame and body. */
export const MarketingAssessmentPaid = marketingAssessment("assessment-paid");
export type MarketingAssessmentPaid = z.infer<typeof MarketingAssessmentPaid>;

export const MARKETING_ASSESSMENT_PAID_SECTIONS =
  MARKETING_ASSESSMENT_SECTIONS;
export const MARKETING_ASSESSMENT_PAID_HEADER = MARKETING_ASSESSMENT_HEADER;
