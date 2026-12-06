import type { MarketingEntry } from "./marketing-entry";
import type { MarketingArtifactId } from "./marketing-org";
import {
  MARKETING_CLIENT_REPORT_HEADER,
  MARKETING_CLIENT_REPORT_SECTIONS,
  MarketingClientReport,
} from "./marketing-art-client-report";

// Artifact ids that belong in this map:
// optimisation-plan, performance-dashboard, performance-report,
// social-report, ranking-report, paid-report, lifecycle-report,
// client-report, client-update, account-plan, escalation, ops-review,
// sop, agency-scorecard.
/** Artifact id -> its entry (schema, sections, header) for this stage. */
export const MARKETING_STAGE_RESULTS = {
  "client-report": {
    schema: MarketingClientReport,
    sections: MARKETING_CLIENT_REPORT_SECTIONS,
    header: MARKETING_CLIENT_REPORT_HEADER,
  },
} as const satisfies Partial<Record<MarketingArtifactId, MarketingEntry>>;
