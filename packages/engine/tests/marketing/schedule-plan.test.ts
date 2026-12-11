import { describe, expect, it } from "vitest";
import {
  marketingAddWorkingDays, marketingBackSchedule, marketingLevelLoad,
  marketingSlipForecast, marketingWorkingDaysBetween, marketingTimes,
} from "../../src/marketing";

// 2026-12-07 is a Monday. Weekend: Saturday and Sunday.
const T = (id: string, days: number, after: string[] = []) =>
  ({ id, days, after });
const tasks = [T("a", 2), T("b", 3, ["a"]), T("c", 1, ["a"]),
  T("d", 2, ["b", "c"])];

describe("working days", () => {
  it("skips the weekend and listed dates", () => {
    expect(marketingAddWorkingDays("2026-12-10", 3)).toBe("2026-12-15");
    expect(marketingAddWorkingDays("2026-12-10", 3, { weekend: [0, 6],
      holidays: ["2026-12-11"] })).toBe("2026-12-16");
    expect(marketingAddWorkingDays("2026-12-12", 0)).toBe("2026-12-14");
    expect(marketingAddWorkingDays("2026-12-15", -3)).toBe("2026-12-10");
  });
  it("counts days between, signed", () => {
    expect(marketingWorkingDaysBetween("2026-12-10", "2026-12-15")).toBe(3);
    expect(marketingWorkingDaysBetween("2026-12-15", "2026-12-10"))
      .toBe(-3);
    expect(marketingWorkingDaysBetween("2026-12-10", "nope")).toBeNull();
  });
});

describe("back schedule and critical path", () => {
  it("finds float and the critical chain", () => {
    const r = marketingTimes(tasks);
    if (!r.ok) throw new Error("refused");
    expect(r.length).toBe(7);
    const f = Object.fromEntries(r.timed.map((t) => [t.id, t.float]));
    expect(f).toEqual({ a: 0, b: 0, c: 2, d: 0 });
  });
  it("schedules back from the due date", () => {
    const r = marketingBackSchedule({ tasks, due: "2026-12-18" });
    if (!r.ok) throw new Error("refused");
    expect(r.startBy).toBe("2026-12-10");
    expect(r.totalWorkingDays).toBe(7);
    expect(r.critical).toEqual(["a", "b", "d"]);
    expect(r.chains).toEqual([["a", "b", "d"]]);
    const c = r.placed.find((p) => p.id === "c")!;
    expect(c.start).toBe("2026-12-14");
    expect(c.latestEnd).toBe("2026-12-16");
    expect(r.nearCritical.tasks).toEqual(["c"]);
  });
  it("moves a weekend due date to the working day before", () => {
    const r = marketingBackSchedule({ tasks, due: "2026-12-19" });
    expect(r.ok && r.dueOn).toBe("2026-12-18");
  });
  it("refuses loops, unknown ids, repeats and bad dates", () => {
    const code = (t: ReturnType<typeof T>[], due = "2026-12-18") => {
      const r = marketingBackSchedule({ tasks: t, due });
      return r.ok ? "ok" : r.code;
    };
    expect(code([T("a", 1, ["b"]), T("b", 1, ["a"])])).toBe("cycle");
    expect(code([T("a", 1, ["z"])])).toBe("unknown-task");
    expect(code([T("a", 1), T("a", 2)])).toBe("duplicate-task");
    expect(code([T("a", -1)])).toBe("bad-task");
    expect(code([T("a", 1)], "2026-02-30")).toBe("bad-date");
  });
});

describe("load levelling", () => {
  const load = (id: string, days: number, hours: number, owner: string,
    after: string[] = []) => ({ id, days, hours, owner, after });
  it("delays a task that clashes, and keeps the others", () => {
    const r = marketingLevelLoad({ hoursPerDay: 6, tasks: [
      load("a", 2, 12, "x"), load("b", 2, 12, "x"),
      load("c", 2, 8, "y")] });
    if (!r.ok) throw new Error("refused");
    expect(r.start).toEqual({ a: 0, b: 2, c: 0 });
    expect(r.delayed).toEqual(["b"]);
    expect(r.length).toBe(4);
    expect(r.unlevelledLength).toBe(2);
    expect(r.peak).toEqual({ x: 6, y: 4 });
  });
  it("lets two tasks share a day when the hours fit", () => {
    const r = marketingLevelLoad({ hoursPerDay: 8, tasks: [
      load("a", 2, 8, "x"), load("b", 2, 8, "x")] });
    expect(r.ok && r.delayed).toEqual([]);
  });
  it("refuses a task over the cap on its own", () => {
    const r = marketingLevelLoad({ hoursPerDay: 4,
      tasks: [load("a", 1, 6, "x")] });
    expect(r.ok).toBe(false);
    expect(!r.ok && r.code).toBe("over-cap");
  });
});

describe("slip forecast", () => {
  const p = (id: string, days: number, spent: number, finished: boolean,
    after: string[] = []) => ({ id, days, after, spent, finished });
  it("scales work left by the overrun seen", () => {
    const r = marketingSlipForecast({ today: "2026-12-14",
      committed: "2026-12-18", bufferDays: 4,
      tasks: [p("a", 2, 3, true), p("b", 3, 0, false, ["a"]),
        p("d", 2, 0, false, ["b"])] });
    if (!r.ok) throw new Error("refused");
    expect(r.overrunRatio).toBe(1.5);
    expect(r.forecastDate).toBe("2026-12-24");
    expect(r.gapWorkingDays).toBe(4);
    expect(r.bufferUsedDays).toBe(4);
    expect(r.percentConsumed).toBe(100);
    expect(r.percentPathDone).toBe(28.6);
  });
  it("never forecasts faster than plan unless allowed", () => {
    const base = { today: "2026-12-14", committed: "2026-12-18",
      bufferDays: 2, tasks: [p("a", 4, 2, true), p("b", 2, 0, false, ["a"])] };
    const slow = marketingSlipForecast(base);
    const fast = marketingSlipForecast({ ...base, allowFaster: true });
    expect(slow.ok && slow.overrunRatio).toBe(1);
    expect(fast.ok && fast.overrunRatio).toBe(0.5);
  });
  it("refuses no tasks or a bad buffer", () => {
    const r = marketingSlipForecast({ today: "2026-12-14", tasks: [],
      committed: "2026-12-18", bufferDays: 1 });
    expect(r.ok).toBe(false);
  });
});
