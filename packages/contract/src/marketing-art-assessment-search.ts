import type { z } from "zod";
import {
  MARKETING_ASSESSMENT_HEADER as HEADER,
  MARKETING_ASSESSMENT_SECTIONS as SECTIONS,
  marketingAssessment,
} from "./marketing-assessment";

/** The whole search assessment: frame and body. */
export const MarketingAssessmentSearch =
  marketingAssessment("assessment-search");
export type MarketingAssessmentSearch =
  z.infer<typeof MarketingAssessmentSearch>;

export const MARKETING_ASSESSMENT_SEARCH_SECTIONS =
  SECTIONS;
export const MARKETING_ASSESSMENT_SEARCH_HEADER =
  HEADER;
