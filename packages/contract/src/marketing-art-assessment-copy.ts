import type { z } from "zod";
import {
  MARKETING_ASSESSMENT_HEADER as HEADER,
  MARKETING_ASSESSMENT_SECTIONS as SECTIONS,
  marketingAssessment,
} from "./marketing-assessment";

/** The whole copy assessment: frame and body. */
export const MarketingAssessmentCopy =
  marketingAssessment("assessment-copy");
export type MarketingAssessmentCopy =
  z.infer<typeof MarketingAssessmentCopy>;

export const MARKETING_ASSESSMENT_COPY_SECTIONS =
  SECTIONS;
export const MARKETING_ASSESSMENT_COPY_HEADER =
  HEADER;
