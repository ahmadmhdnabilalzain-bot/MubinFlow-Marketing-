import { describe, expect, it } from "vitest";
import {
  marketingCheckProjectPlan, marketingCheckStatusReport,
  marketingPlanCalendar, marketingSlipForecast,
} from "../../src/marketing";
import type { MarketingFlowFigures } from "../../src/marketing";

const dates = [
  ["a", "2026-12-14", "2026-12-15", []],
  ["b", "2026-12-16", "2026-12-18", ["a"]],
  ["c", "2026-12-16", "2026-12-16", ["a"]],
  ["d", "2026-12-21", "2026-12-22", ["b", "c"]]] as const;
const days: Record<string, number> = { a: 2, b: 3, c: 1, d: 2 };

const plan = (over: Record<string, unknown> = {}) => ({
  objectiveAndCommitments: { planningWindow: { start: "2026-12-14",
    end: "2026-12-31" } },
  taskSchedule: {
    tasks: dates.map(([id]) => ({ id, days: days[id] })),
    dates: dates.map(([id, start, end, after]) =>
      ({ id, start, end, after })) },
  criticalPathAndBuffers: { chains: [["a", "b", "d"]],
    totalWorkingDays: 7, endDate: "2026-12-22",
    committedDate: "2026-12-22", forecastDate: "2026-12-23",
    gapWorkingDays: 1 },
  calendar: { weekendRule: ["saturday", "sunday"], holidays: [],
    daysRemoved: [] },
  capacity: { rows: [{ agent: "copywriter", week: "2026-12-14",
    plannedHours: 30, availableHours: 40, percent: 75 }] },
  ...over }) as never;

describe("project-plan check", () => {
  it("reads the calendar the plan states", () => {
    const cal = marketingPlanCalendar(plan());
    expect(cal.weekend).toEqual([6, 0]);
  });
  it("passes a plan whose dates and path are right", () => {
    const r = marketingCheckProjectPlan(plan());
    expect(r.differs).toEqual([]);
    expect(r.same).toBe(true);
    expect(r.compared).toBe(8 + 1 + 1 + 1 + 1 + 1);
  });
  it("names a wrong date, a wrong path and a wrong capacity", () => {
    const bad = plan({
      taskSchedule: { tasks: dates.map(([id]) => ({ id, days: days[id] })),
        dates: dates.map(([id, start, end, after]) => ({ id, start,
          end: id === "d" ? "2026-12-23" : end, after })) },
      criticalPathAndBuffers: { chains: [["a", "c", "d"]],
        totalWorkingDays: 8, endDate: "2026-12-22",
        committedDate: "2026-12-22", forecastDate: "2026-12-23",
        gapWorkingDays: 2 },
      capacity: { rows: [{ agent: "copywriter", week: "2026-12-14",
        plannedHours: 30, availableHours: 40, percent: 60 }] } });
    const r = marketingCheckProjectPlan(bad);
    expect(r.differs.map((d) => d.figure)).toEqual([
      "taskSchedule.d.end", "criticalPath.totalWorkingDays",
      "criticalPath.tasks", "criticalPath.gapWorkingDays",
      "capacity.copywriter.2026-12-14"]);
  });
  it("lets a removed date move the schedule", () => {
    const r = marketingCheckProjectPlan(plan({ calendar: {
      weekendRule: ["saturday", "sunday"], holidays: [],
      daysRemoved: ["2026-12-16"] } }));
    expect(r.same).toBe(false);
    expect(r.differs.some((d) => d.figure === "taskSchedule.b.start"))
      .toBe(true);
  });
  it("says so when the tasks cannot be scheduled", () => {
    const loop = plan({ taskSchedule: {
      tasks: [{ id: "a", days: 1 }, { id: "b", days: 1 }],
      dates: [{ id: "a", after: ["b"] }, { id: "b", after: ["a"] }] } });
    const r = marketingCheckProjectPlan(loop);
    expect(r.differs[0]!.figure).toBe("taskSchedule");
  });
});

describe("status-report check", () => {
  const slip = () => {
    const r = marketingSlipForecast({ today: "2026-12-14",
      committed: "2026-12-18", bufferDays: 4,
      tasks: [{ id: "a", days: 2, after: [], spent: 3, finished: true },
        { id: "b", days: 3, after: ["a"], spent: 0, finished: false },
        { id: "d", days: 2, after: ["b"], spent: 0, finished: false }] });
    if (!r.ok) throw new Error("x");
    return r;
  };
  const flow = { finished: 11, reworked: 2, enteredReview: 12,
    reworkRate: 16.7 } as MarketingFlowFigures;
  const report = (over: Record<string, unknown> = {}) => ({
    overall: { committedDate: "2026-12-18", forecastDate: "2026-12-24",
      gapWorkingDays: 4, buffer: { usedDays: 4, percentConsumed: 100,
        percentPathDone: 28.6 } },
    progress: { delivered: 11, throughput: 11,
      rework: { count: 2, outOf: 12, percent: 16.7 } }, ...over }) as never;
  it("passes a report that matches the forecast and the log", () => {
    const r = marketingCheckStatusReport(report(), slip(), flow);
    expect(r.differs).toEqual([]);
    expect(r.same).toBe(true);
  });
  it("names the figures that differ", () => {
    const r = marketingCheckStatusReport(report({
      overall: { committedDate: "2026-12-18", forecastDate: "2026-12-22",
        gapWorkingDays: 2, buffer: { usedDays: 2, percentConsumed: 50,
          percentPathDone: 28.6 } } }), slip(), flow);
    expect(r.differs.map((d) => d.figure)).toEqual([
      "overall.forecastDate", "overall.gapWorkingDays",
      "overall.buffer.usedDays", "overall.buffer.percentConsumed"]);
  });
  it("compares a p85 date only when the report gives one", () => {
    const r = marketingCheckStatusReport(report({ overall: {
      committedDate: "2026-12-18", forecastDate: "2026-12-24",
      p85Date: "2026-12-30", gapWorkingDays: 4,
      buffer: { usedDays: 4, percentConsumed: 100,
        percentPathDone: 28.6 } } }), slip(), flow);
    expect(r.differs.map((d) => d.figure)).toEqual(["overall.p85Date"]);
  });
});
