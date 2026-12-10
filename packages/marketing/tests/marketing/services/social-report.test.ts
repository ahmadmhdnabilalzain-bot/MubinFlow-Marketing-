// The weekly roll-up: figures from readings against the client's own
// earlier weeks, with the base shown, and the document check.
import { describe, expect, it } from "vitest";
import { marketingMemoryHost } from "../../../src/marketing";
import {
  marketingSocialRollWeek,
} from "../../../src/marketing/services/social-report-roll";
import {
  marketingSocialReportCheck, marketingSocialReportCheckLine,
} from "../../../src/marketing/services/social-report-check";
import {
  marketingSocialReport,
} from "../../../src/marketing/services/social-report-read";
import {
  marketingSocialWeekBefore, marketingSocialWeekDays, type MarketingSocialDay,
} from "../../../src/marketing/services/social-report-types";

const WEEK = "2026-W49";
const day = (d: string, reach: number, followers = 1000, more = {}):
  MarketingSocialDay => ({ day: d, state: "read", figures: { reach, followers,
    views: reach * 2, ...more } });
/** Seven days of one week at a steady reach. */
const full = (week: string, reach: number, followers = 1000) =>
  marketingSocialWeekDays(week).map((d, i) => day(d, reach, followers + i));
const history = (reach: number) => [3, 2, 1].flatMap((n) =>
  full(marketingSocialWeekBefore(WEEK, n), reach));

describe("weeks", () => {
  it("lists Monday to Sunday and steps back across a year", () => {
    expect(marketingSocialWeekDays(WEEK)[0]).toBe("2026-11-30");
    expect(marketingSocialWeekDays(WEEK)[6]).toBe("2026-12-06");
    expect(marketingSocialWeekBefore("2026-W01", 1)).toBe("2025-W52");
    expect(marketingSocialWeekDays("nonsense")).toEqual([]);
  });
});

describe("roll the week against the client's own base", () => {
  it("shows the total, the base, the days under it and the change", () => {
    const w = marketingSocialRollWeek("instagram", WEEK,
      [...history(100), ...full(WEEK, 120)]);
    const f = w.figures.reach!;
    expect(f).toMatchObject({ state: "given", total: 840, days: 7,
      rate: 120 });
    if (f.state !== "given") throw new Error("given");
    expect(f.base).toMatchObject({ days: 21, total: 2100, rate: 100 });
    expect(f.base!.weeks).toHaveLength(3);
    expect(f.change).toEqual({ pct: 20, direction: "up" });
  });

  it("gives no change without enough earlier weeks, and says why", () => {
    const one = full(marketingSocialWeekBefore(WEEK, 1), 100);
    const f = marketingSocialRollWeek("instagram", WEEK, [...one,
      ...full(WEEK, 120)]).figures.reach!;
    if (f.state !== "given") throw new Error("given");
    expect(f.base).toBeUndefined();
    expect(f.change.pct).toBeNull();
  });

  it("does not judge a week with fewer than 4 days read", () => {
    const w = marketingSocialRollWeek("instagram", WEEK,
      full(WEEK, 120).slice(0, 3));
    expect(w.enough).toBe(false);
    expect(w.figures).toEqual({});
    expect(w.daysMissing).toHaveLength(4);
  });

  it("leaves a day not read out, never counts it as 0", () => {
    const days = full(WEEK, 100).slice(0, 5);
    days.push({ day: "2026-12-05", state: "failed" });
    const f = marketingSocialRollWeek("instagram", WEEK, days).figures.reach!;
    if (f.state !== "given") throw new Error("given");
    expect([f.total, f.days, f.rate]).toEqual([500, 5, 100]);
  });

  it("compares per day read so a short week is not a drop", () => {
    const short = full(WEEK, 100).slice(0, 4);
    const f = marketingSocialRollWeek("instagram", WEEK,
      [...history(100), ...short]).figures.reach!;
    if (f.state !== "given") throw new Error("given");
    expect(f.change).toEqual({ pct: 0, direction: "level" });
  });

  it("marks a figure the platform did not give, with the day", () => {
    const days = marketingSocialWeekDays(WEEK).map((d) => day(d, 100, 1000,
      { likes: 5 }));
    days[2] = day(days[2]!.day, 100, 1002, { likes: { notGiven:
      "the platform gives no likes" } });
    const w = marketingSocialRollWeek("instagram", WEEK, days);
    expect(w.figures.likes).toEqual({ state: "not-given",
      why: expect.stringContaining("2026-12-02") });
  });

  it("refuses a per-cent change from a base of 0", () => {
    const w = marketingSocialRollWeek("instagram", WEEK,
      [...history(0), ...full(WEEK, 50)]);
    const f = w.figures.reach!;
    if (f.state !== "given") throw new Error("given");
    expect(f.change).toMatchObject({ pct: null });
  });

  it("works followers as a gain against the usual weekly gain", () => {
    const rows = [4, 3, 2, 1, 0].flatMap((n, i) => full(
      marketingSocialWeekBefore(WEEK, n), 100, 1000 + i * 10));
    const f = marketingSocialRollWeek("instagram", WEEK, rows)
      .figures.followers!;
    if (f.state !== "given") throw new Error("given");
    expect(f.total).toBe(10);
    expect(f.base).toMatchObject({ rate: 10 });
    expect(f.change).toEqual({ pct: 0, direction: "level" });
  });
});

describe("the document check", () => {
  const weeks = [marketingSocialRollWeek("instagram", WEEK,
    [...history(100), ...full(WEEK, 120)])];
  const claim = (measure: any, value: number, figure: any = "reach",
    platform = "instagram") => ({ platform, figure, measure, value });

  it("passes figures that match", () => {
    const r = marketingSocialReportCheck(weeks, [claim("total", 840),
      claim("perDay", 120), claim("base", 100), claim("changePct", 20),
      claim("daysRead", 7)]);
    expect(r).toEqual({ ok: true, checked: 5, differs: [] });
  });

  it("names each figure that differs, and the readings' value", () => {
    const r = marketingSocialReportCheck(weeks, [claim("total", 900),
      claim("changePct", 20), claim("perDay", 130, "views")]);
    expect(r.ok).toBe(false);
    expect(r.differs.map((d) => `${d.figure}/${d.measure}`)).toEqual([
      "reach/total", "views/perDay"]);
    expect(marketingSocialReportCheckLine(r)).toContain(
      "instagram reach total: written 900, readings 840");
  });

  it("flags a figure written where none is given, or no platform", () => {
    const nine = [marketingSocialRollWeek("x", WEEK,
      full(WEEK, 10).slice(0, 2))];
    const r = marketingSocialReportCheck([...weeks, ...nine], [
      claim("total", 5, "reach", "x"), claim("total", 1, "reach", "tiktok"),
      claim("total", 7, "likes")]);
    expect(r.differs.map((d) => d.platform)).toEqual(["x", "tiktok",
      "instagram"]);
    expect(r.differs[2]!.computed).toBeNull();
  });
});

describe("the store reader", () => {
  it("reads the week and its base from the daily readings", async () => {
    const host = marketingMemoryHost();
    const rows = [...history(100), ...full(WEEK, 120)];
    for (const r of rows) {
      const w = await host.ports.store.create("demo-bakery", "daily-reading",
        { client: "demo-bakery", platform: "instagram", day: r.day,
          state: "read", readAt: `${r.day}T20:00:00.000Z`,
          figures: Object.fromEntries(["reach", "views", "profileVisits",
            "followers", "likes", "comments", "shares", "saves",
            "interactions", "linkTaps"].map((k) => [k, (r.figures as any)[k]
            ?? 1])), source: { platform: "instagram", via: "test" } });
      expect(w.ok).toBe(true);
    }
    const got = await marketingSocialReport(host.ports.store, "demo-bakery",
      WEEK, ["instagram", "tiktok"]);
    if (!got.ok) throw new Error(got.why);
    expect(got.weeks[0]!.figures.reach).toMatchObject({ total: 840,
      change: { pct: 20 } });
    expect(got.weeks[1]!.enough).toBe(false);
    const bad = await marketingSocialReport(host.ports.store, "demo-bakery",
      "bad", ["instagram"]);
    expect(bad.ok).toBe(false);
  });
});
