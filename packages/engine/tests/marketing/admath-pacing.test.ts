import { describe, expect, it } from "vitest";
import {
  marketingPacing, marketingPacingDays,
} from "../../src/marketing/admath-pacing";

const flight = { budget: 3100, start: "2027-01-01", end: "2027-01-31" };

// Worked by hand. 1 to 31 January is 31 days; 3,100 / 31 = 100 a day.
// On 10 January, 10 days are gone: planned 100 x 10 = 1,000.
//   spent 1,300: variance +300, pace 1.3 (30 percent ahead), at this
//   rate 1,300 / 10 x 31 = 4,030 by the end; to land on 3,100 each of
//   the 21 days left may spend (3,100 - 1,300) / 21 = 85.714
//   spent 700: variance -300, pace 0.7: behind
//   spent 1,050: pace 1.05, inside the 10 percent band: on pace
describe("pacing", () => {
  const at = (spent: number, asOf = "2027-01-10") =>
    marketingPacing({ ...flight, asOf, spent });
  it("reads a flight ahead of its plan", () => {
    const p = at(1300);
    if (!p.ok) throw new Error("refused");
    expect(p).toMatchObject({ status: "ahead", totalDays: 31,
      daysElapsed: 10 });
    expect(p.plannedToDate).toBeCloseTo(1000, 10);
    expect(p.variance).toBeCloseTo(300, 10);
    expect(p.paceRatio).toBeCloseTo(1.3, 10);
    expect(p.projectedTotal).toBeCloseTo(4030, 8);
    expect(p.perDayToFinish).toBeCloseTo(85.714286, 5);
  });
  it("reads behind, on pace and the edge of the band", () => {
    expect(at(700)).toMatchObject({ status: "behind" });
    expect(at(1050)).toMatchObject({ status: "on-pace" });
    expect(at(1100)).toMatchObject({ status: "on-pace" });
    expect(at(1101)).toMatchObject({ status: "ahead" });
    expect(at(900)).toMatchObject({ status: "on-pace" });
    expect(at(899)).toMatchObject({ status: "behind" });
  });
  it("reads before the start, the last day and past it", () => {
    expect(at(0, "2026-12-31")).toMatchObject({ status: "not-started",
      daysElapsed: 0, paceRatio: null, projectedTotal: null });
    expect(at(3000, "2027-01-31")).toMatchObject({ status: "finished",
      perDayToFinish: null });
    expect(at(3000, "2027-03-01")).toMatchObject({ status: "finished",
      daysElapsed: 31 });
  });
  it("names overspend whatever the day", () => {
    expect(at(3200)).toMatchObject({ status: "overspent" });
  });
  it("counts both end days, across a month and a year end", () => {
    const p = marketingPacing({ budget: 700, start: "2026-12-29",
      end: "2027-01-04", asOf: "2026-12-31", spent: 300 });
    if (!p.ok) throw new Error("refused");
    expect(p.totalDays).toBe(7);
    expect(p.daysElapsed).toBe(3);
    expect(p.plannedToDate).toBeCloseTo(300, 10);
    expect(p.status).toBe("on-pace");
  });
  it("refuses spend before the start, a backward flight, bad dates", () => {
    expect(at(10, "2026-12-31")).toMatchObject({ ok: false,
      code: "out-of-order" });
    expect(marketingPacing({ ...flight, end: "2026-12-01", asOf:
      "2027-01-10", spent: 1 })).toMatchObject({ ok: false });
    expect(at(1, "2027-02-30").ok).toBe(false);
    expect(marketingPacing({ ...flight, asOf: "10 Jan", spent: 1 }).ok)
      .toBe(false);
    expect(marketingPacing({ ...flight, budget: 0, asOf: "2027-01-10",
      spent: 1 }).ok).toBe(false);
  });
  it("handles a leap day", () => {
    const p = marketingPacing({ budget: 290, start: "2028-02-01",
      end: "2028-02-29", asOf: "2028-02-29", spent: 290 });
    if (!p.ok) throw new Error("refused");
    expect(p.totalDays).toBe(29);
    expect(p.status).toBe("finished");
  });
});

// By day: 3 days, budget 300, plan 100 a day. Spent 120, 90, 110.
// Running actual: 120, 210, 320; planned 100, 200, 300; variance
// +20, +10, +20.
describe("pacing by day", () => {
  const f = { budget: 300, start: "2027-02-01", end: "2027-02-03" };
  it("gives running planned and actual", () => {
    const r = marketingPacingDays({ ...f, daily: [
      { date: "2027-02-02", spend: 90 }, { date: "2027-02-01", spend: 120 },
      { date: "2027-02-03", spend: 110 }] });
    if (!r.ok) throw new Error("refused");
    expect(r.rows.map((x) => x.actual)).toEqual([120, 210, 320]);
    expect(r.rows.map((x) => Math.round(x.planned))).toEqual([100, 200,
      300]);
    expect(r.rows.map((x) => Math.round(x.variance)))
      .toEqual([20, 10, 20]);
  });
  it("never reads a missing day as nought", () => {
    const r = marketingPacingDays({ ...f, daily: [
      { date: "2027-02-01", spend: 120 }, { date: "2027-02-03", spend: 1 }] });
    expect(r).toMatchObject({ ok: false });
    if (!r.ok) expect(r.message).toMatch(/2027-02-02/);
  });
  it("refuses a day after the end and a repeated day", () => {
    expect(marketingPacingDays({ ...f, daily: [
      { date: "2027-02-01", spend: 1 }, { date: "2027-02-02", spend: 1 },
      { date: "2027-02-03", spend: 1 }, { date: "2027-02-04", spend: 1 }] })
      .ok).toBe(false);
    expect(marketingPacingDays({ ...f, daily: [
      { date: "2027-02-01", spend: 1 }, { date: "2027-02-01", spend: 1 }] })
      .ok).toBe(false);
  });
});
