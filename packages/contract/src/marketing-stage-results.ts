import type { MarketingEntry } from "./marketing-entry";
import type { MarketingArtifactId } from "./marketing-org";
import {
  MARKETING_CLIENT_REPORT_HEADER,
  MARKETING_CLIENT_REPORT_SECTIONS,
  MarketingClientReport,
} from "./marketing-art-client-report";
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
} as const satisfies Partial<Record<MarketingArtifactId, MarketingEntry>>;
