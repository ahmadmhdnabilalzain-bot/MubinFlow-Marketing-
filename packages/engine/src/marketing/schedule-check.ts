// Schedule check: the `project-plan` and `status-report` figures
// against the ones computed from the plan's own tasks. Source read
// (2026-12-10): the `MarketingProjectPlanBody` and
// `MarketingStatusReportBody` schemas of `contract` and the templates
// of the same names. The plan is scheduled forward from its planning
// window start on its own calendar (weekend rule and removed dates);
// each written date, path figure and capacity percent is compared.
import type {
  MarketingProjectPlanBody, MarketingStatusReportBody,
} from "@payroll/contract";
import { MarketingFigureLog } from "./agency-diff";
import { GULF_ANNOUNCEMENTS } from "./gulf-calendar-moving";
import type { GulfAnnouncement } from "./gulf-calendar-moving";
import type { MarketingFigureCheck } from "./agency-diff";
import type { MarketingFlowFigures } from "./agency-flow";
import { marketingBackSchedule } from "./schedule-back";
import type { MarketingBackPlan } from "./schedule-back";
import {
  marketingAddWorkingDays, marketingWorkingDaysBetween,
} from "./schedule-days";
import type { MarketingCalendar } from "./schedule-days";
import type { MarketingSlip } from "./schedule-slip";

const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday",
  "friday", "saturday"];

/** The calendar a plan states: its weekend days and removed dates.
 * Announcements come from the record, never from the plan. */
export function marketingPlanCalendar(plan: MarketingProjectPlanBody,
  announced: readonly GulfAnnouncement[] = GULF_ANNOUNCEMENTS):
  MarketingCalendar {
  const c = plan.calendar;
  const listed = c.holidays.flatMap((h) => h.dates)
    .filter((d) => !c.opens?.includes(d));
  return { weekend: c.weekendRule.map((d) => DAYS.indexOf(d)),
    holidays: [...listed, ...c.daysRemoved], announced,
    ...(c.opens ? { opens: c.opens } : {}) };
}

/** The plan scheduled forward from its window start, or null when it
 * cannot be scheduled (a loop, an unknown id, a bad date). */
export function marketingPlanComputed(
  plan: MarketingProjectPlanBody): MarketingBackPlan | null {
  const cal = marketingPlanCalendar(plan);
  const tasks = plan.taskSchedule.tasks.map((t) => ({ id: t.id,
    days: t.days, after: plan.taskSchedule.dates.find(
      (d) => d.id === t.id)?.after ?? [] }));
  const start = plan.objectiveAndCommitments.planningWindow.start;
  const probe = marketingBackSchedule({ tasks, due: start, calendar: cal });
  if (!probe.ok) return null;
  const due = marketingAddWorkingDays(start,
    Math.max(probe.totalWorkingDays - 1, 0), cal);
  if (due === null) return null;
  const out = marketingBackSchedule({ tasks, due, calendar: cal });
  return out.ok ? out : null;
}

/** Names each project-plan figure that differs from the computed one:
 * every task's dates, the critical path, its length and end date, the
 * gap to the committed date, and each capacity percent. */
export function marketingCheckProjectPlan(plan: MarketingProjectPlanBody):
  MarketingFigureCheck {
  const log = new MarketingFigureLog("project-plan");
  const got = marketingPlanComputed(plan);
  if (got === null) {
    log.text("taskSchedule", "schedulable", "not schedulable");
    return log.result();
  }
  const cal = marketingPlanCalendar(plan);
  for (const d of plan.taskSchedule.dates) {
    const p = got.placed.find((x) => x.id === d.id)!;
    log.text(`taskSchedule.${d.id}.start`, d.start, p.start);
    log.text(`taskSchedule.${d.id}.end`, d.end, p.end);
  }
  const cp = plan.criticalPathAndBuffers;
  log.cell("criticalPath.totalWorkingDays", { value: cp.totalWorkingDays },
    got.totalWorkingDays);
  log.text("criticalPath.endDate", cp.endDate, got.dueOn);
  log.text("criticalPath.tasks", [...cp.chains.flat()].sort().join(","),
    [...got.critical].sort().join(","));
  log.cell("criticalPath.gapWorkingDays", { value: cp.gapWorkingDays },
    marketingWorkingDaysBetween(cp.committedDate, cp.forecastDate, cal));
  for (const c of plan.capacity.rows) {
    log.cell(`capacity.${c.agent}.${c.week}`, { value: c.percent },
      c.availableHours === 0 ? null
        : Math.round((1000 * c.plannedHours) / c.availableHours) / 10);
  }
  return log.result();
}

/** Names each status-report figure that differs from the computed
 * one: the forecast date, the gap, the buffer figures, delivered,
 * throughput and rework. */
export function marketingCheckStatusReport(doc: MarketingStatusReportBody,
  slip: MarketingSlip, flow: MarketingFlowFigures,
  cal?: MarketingCalendar): MarketingFigureCheck {
  const log = new MarketingFigureLog("status-report");
  const o = doc.overall;
  log.text("overall.forecastDate", o.forecastDate, slip.forecastDate);
  log.cell("overall.gapWorkingDays", { value: o.gapWorkingDays },
    marketingWorkingDaysBetween(o.committedDate, slip.forecastDate, cal));
  if (o.p85Date !== undefined) {
    log.text("overall.p85Date", o.p85Date, slip.p85Date ?? null);
  }
  log.cell("overall.buffer.usedDays", { value: o.buffer.usedDays },
    slip.bufferUsedDays);
  log.cell("overall.buffer.percentConsumed",
    { value: o.buffer.percentConsumed }, slip.percentConsumed);
  log.cell("overall.buffer.percentPathDone",
    { value: o.buffer.percentPathDone }, slip.percentPathDone);
  const p = doc.progress;
  log.cell("progress.delivered", { value: p.delivered }, flow.finished);
  log.cell("progress.throughput", { value: p.throughput }, flow.finished);
  log.cell("progress.rework.count", { value: p.rework.count },
    flow.reworked);
  log.cell("progress.rework.outOf", { value: p.rework.outOf },
    flow.enteredReview);
  log.cell("progress.rework.percent", { value: p.rework.percent },
    flow.reworkRate);
  return log.result();
}
