import type { z } from "zod";
import {
  MARKETING_ASSESSMENT_HEADER,
  MARKETING_ASSESSMENT_SECTIONS,
  marketingAssessment,
} from "./marketing-assessment";

/** The whole search assessment: frame and body. */
export const MarketingAssessmentSearch = marketingAssessment("assessment-search");
export type MarketingAssessmentSearch = z.infer<typeof MarketingAssessmentSearch>;

export const MARKETING_ASSESSMENT_SEARCH_SECTIONS =
  MARKETING_ASSESSMENT_SECTIONS;
export const MARKETING_ASSESSMENT_SEARCH_HEADER = MARKETING_ASSESSMENT_HEADER;
