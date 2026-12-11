import type { MarketingEntry } from "./marketing-entry";
import type { MarketingArtifactId } from "./marketing-org";
import {
  MARKETING_CHANGE_ORDER_SECTIONS,
  MarketingChangeOrder,
} from "./marketing-art-change-order";
import {
  MARKETING_PROJECT_PLAN_HEADER,
  MARKETING_PROJECT_PLAN_SECTIONS,
  MarketingProjectPlan,
} from "./marketing-art-project-plan";
import {
  MARKETING_STATUS_REPORT_HEADER,
  MARKETING_STATUS_REPORT_SECTIONS,
  MarketingStatusReport,
} from "./marketing-art-status-report";
import {
  MARKETING_TASK_LOG_HEADER,
  MARKETING_TASK_LOG_SECTIONS,
  MarketingTaskLog,
} from "./marketing-art-task-log";
import {
  MARKETING_WORK_REQUEST_HEADER,
  MARKETING_WORK_REQUEST_SECTIONS,
  MarketingWorkRequest,
} from "./marketing-art-work-request";

import {
  MARKETING_SERVICE_PLAN_HEADER,
  MARKETING_SERVICE_PLAN_SECTIONS,
  MarketingServicePlan,
} from "./marketing-art-service-plan";
// Artifact ids that belong in this map:
// project-plan, status-report, task-log, work-request, change-order.
/** Artifact id -> its entry (schema, sections, header) for this stage. */
export const MARKETING_STAGE_PLANNING = {
  "service-plan": {
    schema: MarketingServicePlan,
    sections: MARKETING_SERVICE_PLAN_SECTIONS,
    header: MARKETING_SERVICE_PLAN_HEADER,
  },
  "change-order": {
    schema: MarketingChangeOrder,
    sections: MARKETING_CHANGE_ORDER_SECTIONS,
    header: [],
  },
  "project-plan": {
    schema: MarketingProjectPlan,
    sections: MARKETING_PROJECT_PLAN_SECTIONS,
    header: MARKETING_PROJECT_PLAN_HEADER,
  },
  "status-report": {
    schema: MarketingStatusReport,
    sections: MARKETING_STATUS_REPORT_SECTIONS,
    header: MARKETING_STATUS_REPORT_HEADER,
  },
  "task-log": {
    schema: MarketingTaskLog,
    sections: MARKETING_TASK_LOG_SECTIONS,
    header: MARKETING_TASK_LOG_HEADER,
  },
  "work-request": {
    schema: MarketingWorkRequest,
    sections: MARKETING_WORK_REQUEST_SECTIONS,
    header: MARKETING_WORK_REQUEST_HEADER,
  },
} as const satisfies Partial<Record<MarketingArtifactId, MarketingEntry>>;
