import { describe, expect, it } from "vitest";
import { ADAPT, adapt, clamp, damp, type Adapt } from "../src/math";

describe("damp and clamp", () => {
  it("moves part of the way and never overshoots", () => {
    expect(damp(0, 10, 0.5)).toBe(5);
    expect(damp(0, 10, 2)).toBe(10);
    expect(damp(0, 10, -1)).toBe(0);
    expect(clamp(5, 0, 1)).toBe(1);
  });
});

const run = (ms: number, n: number, s: Adapt): Adapt => {
  for (let i = 0; i < n; i++) s = adapt(s, ms);
  return s;
};
const start: Adapt = { ema: 0, ratio: 1, wait: 0 };

describe("adaptive resolution", () => {
  it("holds still when frames are on time", () => {
    expect(run(16.7, 300, start).ratio).toBe(1);
  });
  it("steps the ratio down when frames are slow", () => {
    expect(run(40, 60, start).ratio).toBeLessThan(1);
  });
  it("waits between steps", () => {
    const s = run(40, 1, start);
    expect(run(40, ADAPT.cooldown - 2, s).ratio).toBe(s.ratio);
  });
  it("never goes below the floor and never back up", () => {
    const slow = run(80, 2000, start);
    expect(slow.ratio).toBeCloseTo(ADAPT.floor, 5);
    expect(run(8, 500, slow).ratio).toBe(slow.ratio);
  });
});
