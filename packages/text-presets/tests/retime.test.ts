import { describe, expect, it } from "vitest";
import { makePlan, retime, stateAt } from "../src";

const EN = "Grand Opening";

describe("retiming", () => {
  it("fits a plan to a total length, ending exactly there", () => {
    const plan = makePlan(EN, "rise-in", { total: 2 });
    expect(plan.end - plan.start).toBeCloseTo(2, 6);
    const longer = makePlan(EN, "rise-in", { total: 6 });
    expect(longer.end - longer.start).toBeCloseTo(6, 6);
  });

  it("keeps the order and the shape when it stretches", () => {
    const base = makePlan(EN, "pop-in");
    const slow = retime(base, { total: 5 });
    const rank = (p: typeof base) => p.timings
      .map((t, i) => [t.start, i] as const)
      .sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    expect(rank(slow)).toEqual(rank(base));
    const k = slow.timings[3]!.dur / base.timings[3]!.dur;
    expect(slow.timings[7]!.dur / base.timings[7]!.dur).toBeCloseTo(k, 9);
  });

  it("runs twice as fast at speed 2 and keeps the start put", () => {
    const base = makePlan(EN, "fade-in", { start: 1 });
    const fast = makePlan(EN, "fade-in", { start: 1, speed: 2 });
    expect(fast.start).toBe(1);
    expect(fast.end - 1).toBeCloseTo((base.end - 1) / 2, 6);
  });

  it("takes each, dur, start and order from the caller", () => {
    const plan = makePlan("abc", "rise-in", { each: 0.5, dur: 0.2, start: 2 });
    expect(plan.timings.map((t) => t.start)).toEqual([2, 2.5, 3]);
    expect(plan.timings[0]!.dur).toBe(0.2);
    expect(plan.end).toBeCloseTo(3.2, 9);
  });

  it("changes what is drawn at a given moment", () => {
    const base = makePlan(EN, "rise-in");
    const quick = makePlan(EN, "rise-in", { speed: 4 });
    const t = base.timings[2]!.start + 0.2;
    expect(stateAt(quick, 2, t).opacity)
      .toBeGreaterThan(stateAt(base, 2, t).opacity);
  });

  it("refuses a length that is not positive", () => {
    const p = makePlan(EN, "rise-in");
    expect(() => retime(p, { total: 0 })).toThrow(RangeError);
    expect(() => retime(p, { speed: -1 })).toThrow(RangeError);
  });
});
