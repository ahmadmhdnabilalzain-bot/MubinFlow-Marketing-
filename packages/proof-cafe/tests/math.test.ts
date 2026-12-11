import { describe, expect, it } from "vitest";
import { ADAPT, TURN, adapt, beatFor, clamp, damp, yawFor, type Adapt }
  from "../src/math";
import { progressOf } from "../src/story";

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

describe("the story turn", () => {
  it("starts and ends facing the front, half way round on the back", () => {
    expect(yawFor(0)).toBe(0);
    expect(yawFor(TURN.b)).toBeCloseTo(Math.PI, 6);
    expect(yawFor((TURN.b + TURN.c) / 2)).toBeCloseTo(Math.PI, 6);
    expect(yawFor(1)).toBeCloseTo(Math.PI * 2, 6);
  });
  it("only ever turns one way, smoothly", () => {
    let last = 0;
    for (let i = 0; i <= 200; i++) {
      const y = yawFor(i / 200);
      expect(y).toBeGreaterThanOrEqual(last);
      expect(y - last).toBeLessThan(0.12);
      last = y;
    }
  });
  it("shows the origin beat while the back is turned to you", () => {
    expect(beatFor(0.05)).toBe(1);
    expect(beatFor((TURN.b + TURN.c) / 2)).toBe(2);
    expect(beatFor(0.9)).toBe(3);
  });
  it("measures progress through the tall section", () => {
    expect(progressOf(0, 3000, 900)).toBe(0);
    expect(progressOf(-1050, 3000, 900)).toBe(0.5);
    expect(progressOf(-9999, 3000, 900)).toBe(1);
    expect(progressOf(400, 3000, 900)).toBe(0);
    expect(progressOf(0, 800, 900)).toBe(0);
  });
});
