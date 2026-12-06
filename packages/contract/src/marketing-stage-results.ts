import type { MarketingEntry } from "./marketing-entry";
import type { MarketingArtifactId } from "./marketing-org";
import {
  MARKETING_CLIENT_REPORT_HEADER,
  MARKETING_CLIENT_REPORT_SECTIONS,
  MarketingClientReport,
} from "./marketing-art-client-report";
import {
  MARKETING_ACCOUNT_PLAN_HEADER,
  MARKETING_ACCOUNT_PLAN_SECTIONS,
  MarketingAccountPlan,
} from "./marketing-art-account-plan";
import {
  MARKETING_AGENCY_SCORECARD_HEADER,
  MARKETING_AGENCY_SCORECARD_SECTIONS,
  MarketingAgencyScorecard,
} from "./marketing-art-agency-scorecard";
import {
  MARKETING_CLIENT_UPDATE_HEADER,
  MARKETING_CLIENT_UPDATE_SECTIONS,
  MarketingClientUpdate,
} from "./marketing-art-client-update";
import {
  MARKETING_ESCALATION_HEADER,
  MARKETING_ESCALATION_SECTIONS,
  MarketingEscalation,
} from "./marketing-art-escalation";
import {
  MARKETING_OPS_REVIEW_HEADER,
  MARKETING_OPS_REVIEW_SECTIONS,
  MarketingOpsReview,
} from "./marketing-art-ops-review";
import {
  MARKETING_SOP_HEADER,
  MARKETING_SOP_SECTIONS,
  MarketingSop,
} from "./marketing-art-sop";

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
  "client-update": {
    schema: MarketingClientUpdate,
    sections: MARKETING_CLIENT_UPDATE_SECTIONS,
    header: MARKETING_CLIENT_UPDATE_HEADER,
  },
  "account-plan": {
    schema: MarketingAccountPlan,
    sections: MARKETING_ACCOUNT_PLAN_SECTIONS,
    header: MARKETING_ACCOUNT_PLAN_HEADER,
  },
  "escalation": {
    schema: MarketingEscalation,
    sections: MARKETING_ESCALATION_SECTIONS,
    header: MARKETING_ESCALATION_HEADER,
  },
  "ops-review": {
    schema: MarketingOpsReview,
    sections: MARKETING_OPS_REVIEW_SECTIONS,
    header: MARKETING_OPS_REVIEW_HEADER,
  },
  "sop": {
    schema: MarketingSop,
    sections: MARKETING_SOP_SECTIONS,
    header: MARKETING_SOP_HEADER,
  },
  "agency-scorecard": {
    schema: MarketingAgencyScorecard,
    sections: MARKETING_AGENCY_SCORECARD_SECTIONS,
    header: MARKETING_AGENCY_SCORECARD_HEADER,
  },
} as const satisfies Partial<Record<MarketingArtifactId, MarketingEntry>>;
