import { describe, expect, it } from "vitest";
import { createSim } from "../src/sim";

const grid = () => {
  const h: number[] = [];
  for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) {
    h.push(100 + x * 20, 100 + y * 20);
  }
  return new Float32Array(h);
};
const run = (s: ReturnType<typeof createSim>, sec: number,
  p: { x: number; y: number } | null) => {
  for (let t = 0; t < sec; t += 1 / 60) s.step(1 / 60, p);
};

describe("particle sim", () => {
  it("starts formed when asked", () => {
    const s = createSim(grid(), { start: "formed" });
    expect(s.displacement()).toBe(0);
    expect(s.settled()).toBe(true);
  });

  it("assembles from scattered", () => {
    const s = createSim(grid(), { start: "scattered", width: 400,
      height: 400 });
    expect(s.displacement()).toBeGreaterThan(50);
    run(s, 5, null);
    expect(s.settled()).toBe(true);
  });

  it("scatters from the pointer, then returns", () => {
    const s = createSim(grid(), { start: "formed", radius: 120,
      push: 4000 });
    run(s, 1, { x: 190, y: 190 });
    expect(s.displacement()).toBeGreaterThan(10);
    run(s, 6, null);
    expect(s.settled()).toBe(true);
    expect(s.displacement()).toBeLessThan(0.3);
  });

  it("leaves particles beyond the radius where they are", () => {
    const s = createSim(grid(), { start: "formed", radius: 60,
      push: 4000 });
    run(s, 0.5, { x: 100, y: 100 });
    const far = 99;
    expect(s.x[far]).toBeCloseTo(280, 3);
    expect(s.y[far]).toBeCloseTo(280, 3);
    expect(Math.hypot(s.x[0]! - 100, s.y[0]! - 100)).toBeGreaterThan(0);
  });

  it("pushes away from the pointer, not toward it", () => {
    const s = createSim(grid(), { start: "formed", radius: 150,
      push: 4000 });
    run(s, 0.3, { x: 190, y: 190 });
    const d0 = Math.hypot(100 - 190, 100 - 190);
    expect(Math.hypot(s.x[0]! - 190, s.y[0]! - 190)).toBeGreaterThan(d0);
  });

  it("repeats for one seed", () => {
    const a = createSim(grid(), { start: "scattered", seed: 3,
      width: 400, height: 400 });
    const b = createSim(grid(), { start: "scattered", seed: 3,
      width: 400, height: 400 });
    run(a, 1, { x: 200, y: 200 }); run(b, 1, { x: 200, y: 200 });
    expect(Array.from(a.x)).toEqual(Array.from(b.x));
  });

  it("stays finite after a long frame", () => {
    const s = createSim(grid(), { start: "formed", radius: 120,
      push: 4000 });
    s.step(2, { x: 190, y: 190 });
    s.step(2, null);
    for (const v of s.x) expect(Number.isFinite(v)).toBe(true);
    for (const v of s.y) expect(Number.isFinite(v)).toBe(true);
  });

  it("snaps to the formed shape on demand", () => {
    const s = createSim(grid(), { start: "scattered", width: 400,
      height: 400 });
    s.snap();
    expect(s.displacement()).toBe(0);
  });
});
