import {
  MARKETING_CLIENT_REPORT_SECTIONS,
  MarketingClientReport,
} from "./marketing-art-client-report";

// Artifact ids that belong in this map:
// optimisation-plan, performance-dashboard, performance-report,
// social-report, ranking-report, paid-report, lifecycle-report,
// client-report, client-update, account-plan, escalation, ops-review,
// sop, agency-scorecard.
/** Artifact id -> whole-document schema, for this stage. */
export const MARKETING_STAGE_RESULTS = {
  "client-report": MarketingClientReport,
} as const;

/** Artifact id -> template heading -> body key, for this stage. */
export const MARKETING_SECTIONS_RESULTS = {
  "client-report": MARKETING_CLIENT_REPORT_SECTIONS,
} as const;
