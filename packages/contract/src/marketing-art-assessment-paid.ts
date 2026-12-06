import type { z } from "zod";
import {
  MARKETING_ASSESSMENT_HEADER as HEADER,
  MARKETING_ASSESSMENT_SECTIONS as SECTIONS,
  marketingAssessment,
} from "./marketing-assessment";

/** The whole paid assessment: frame and body. */
export const MarketingAssessmentPaid =
  marketingAssessment("assessment-paid");
export type MarketingAssessmentPaid =
  z.infer<typeof MarketingAssessmentPaid>;

export const MARKETING_ASSESSMENT_PAID_SECTIONS =
  SECTIONS;
export const MARKETING_ASSESSMENT_PAID_HEADER =
  HEADER;
