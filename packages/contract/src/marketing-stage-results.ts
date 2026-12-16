import type { MarketingEntry } from "./marketing-entry";
import type { MarketingArtifactId } from "./marketing-org";
import {
  MARKETING_EFFECTIVENESS_CASE_HEADER,
  MARKETING_EFFECTIVENESS_CASE_SECTIONS,
  MarketingEffectivenessCase,
} from "./marketing-art-effectiveness-case";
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
import {
  MARKETING_USAGE_REPORT_HEADER,
  MARKETING_USAGE_REPORT_SECTIONS,
  MarketingUsageReport,
} from "./marketing-art-usage-report";
import {
  MARKETING_OPTIMISATION_PLAN_HEADER,
  MARKETING_OPTIMISATION_PLAN_SECTIONS,
  MarketingOptimisationPlan,
} from "./marketing-art-optimisation-plan";
import {
  MARKETING_PERFORMANCE_DASHBOARD_HEADER,
  MARKETING_PERFORMANCE_DASHBOARD_SECTIONS,
  MarketingPerformanceDashboard,
} from "./marketing-art-performance-dashboard";
import {
  MARKETING_PERFORMANCE_REPORT_HEADER,
  MARKETING_PERFORMANCE_REPORT_SECTIONS,
  MarketingPerformanceReport,
} from "./marketing-art-performance-report";
import {
  MARKETING_SOCIAL_REPORT_HEADER,
  MARKETING_SOCIAL_REPORT_SECTIONS,
  MarketingSocialReport,
} from "./marketing-art-social-report";
import {
  MARKETING_RANKING_REPORT_HEADER,
  MARKETING_RANKING_REPORT_SECTIONS,
  MarketingRankingReport,
} from "./marketing-art-ranking-report";
import {
  MARKETING_PAID_REPORT_HEADER,
  MARKETING_PAID_REPORT_SECTIONS,
  MarketingPaidReport,
} from "./marketing-art-paid-report";
import {
  MARKETING_LIFECYCLE_REPORT_HEADER,
  MARKETING_LIFECYCLE_REPORT_SECTIONS,
  MarketingLifecycleReport,
} from "./marketing-art-lifecycle-report";
import {
  MARKETING_LEARNING_LOG_HEADER,
  MARKETING_LEARNING_LOG_SECTIONS,
  MarketingLearningLog,
} from "./marketing-art-learning-log";
import {
  MARKETING_MEETING_NOTES_HEADER, MARKETING_MEETING_NOTES_SECTIONS,
  MarketingMeetingNotes,
} from "./marketing-art-meeting-notes";

import {
  MARKETING_SERVICE_UPDATE_HEADER,
  MARKETING_SERVICE_UPDATE_SECTIONS,
  MarketingServiceUpdate,
} from "./marketing-art-service-update";
// Artifact ids that belong in this map:
// optimisation-plan, performance-dashboard, performance-report,
// social-report, ranking-report, paid-report, lifecycle-report,
// client-report, effectiveness-case, client-update, account-plan,
// escalation, ops-review, sop, usage-report, agency-scorecard,
// learning-log, meeting-notes.
/** Artifact id -> its entry (schema, sections, header) for this stage. */
export const MARKETING_STAGE_RESULTS = {
  "service-update": {
    schema: MarketingServiceUpdate,
    sections: MARKETING_SERVICE_UPDATE_SECTIONS,
    header: MARKETING_SERVICE_UPDATE_HEADER,
  },
  "client-report": {
    schema: MarketingClientReport,
    sections: MARKETING_CLIENT_REPORT_SECTIONS,
    header: MARKETING_CLIENT_REPORT_HEADER,
  },
  "effectiveness-case": {
    schema: MarketingEffectivenessCase,
    sections: MARKETING_EFFECTIVENESS_CASE_SECTIONS,
    header: MARKETING_EFFECTIVENESS_CASE_HEADER,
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
  "meeting-notes": {
    schema: MarketingMeetingNotes,
    sections: MARKETING_MEETING_NOTES_SECTIONS,
    header: MARKETING_MEETING_NOTES_HEADER,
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
  "usage-report": {
    schema: MarketingUsageReport,
    sections: MARKETING_USAGE_REPORT_SECTIONS,
    header: MARKETING_USAGE_REPORT_HEADER,
  },
  "agency-scorecard": {
    schema: MarketingAgencyScorecard,
    sections: MARKETING_AGENCY_SCORECARD_SECTIONS,
    header: MARKETING_AGENCY_SCORECARD_HEADER,
  },
  "optimisation-plan": {
    schema: MarketingOptimisationPlan,
    sections: MARKETING_OPTIMISATION_PLAN_SECTIONS,
    header: MARKETING_OPTIMISATION_PLAN_HEADER,
  },
  "performance-dashboard": {
    schema: MarketingPerformanceDashboard,
    sections: MARKETING_PERFORMANCE_DASHBOARD_SECTIONS,
    header: MARKETING_PERFORMANCE_DASHBOARD_HEADER,
  },
  "performance-report": {
    schema: MarketingPerformanceReport,
    sections: MARKETING_PERFORMANCE_REPORT_SECTIONS,
    header: MARKETING_PERFORMANCE_REPORT_HEADER,
  },
  "social-report": {
    schema: MarketingSocialReport,
    sections: MARKETING_SOCIAL_REPORT_SECTIONS,
    header: MARKETING_SOCIAL_REPORT_HEADER,
  },
  "ranking-report": {
    schema: MarketingRankingReport,
    sections: MARKETING_RANKING_REPORT_SECTIONS,
    header: MARKETING_RANKING_REPORT_HEADER,
  },
  "paid-report": {
    schema: MarketingPaidReport,
    sections: MARKETING_PAID_REPORT_SECTIONS,
    header: MARKETING_PAID_REPORT_HEADER,
  },
  "lifecycle-report": {
    schema: MarketingLifecycleReport,
    sections: MARKETING_LIFECYCLE_REPORT_SECTIONS,
    header: MARKETING_LIFECYCLE_REPORT_HEADER,
  },
  "learning-log": {
    schema: MarketingLearningLog,
    sections: MARKETING_LEARNING_LOG_SECTIONS,
    header: MARKETING_LEARNING_LOG_HEADER,
  },
} as const satisfies Partial<Record<MarketingArtifactId, MarketingEntry>>;
