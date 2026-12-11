import { describe, expect, it } from "vitest";
import { solveSketch, type SketchSpec } from "../src/render/sketch";

// A 40 x 25 rectangle, drawn badly, fixed only by dimensions.
const rect: SketchSpec = {
  points: [[0.2, -0.3], [37, 2], [41, 29], [-3, 22]],
  outline: [0, 1, 2, 3],
  constraints: [
    { type: "fix", p: 0, at: [0, 0] },
    { type: "horizontal", a: 0, b: 1 },
    { type: "vertical", a: 1, b: 2 },
    { type: "horizontal", a: 3, b: 2 },
    { type: "vertical", a: 0, b: 3 },
    { type: "distance", a: 0, b: 1, value: 40 },
    { type: "distance", a: 1, b: 2, value: 25 },
  ],
};

describe("sketch solver", () => {
  it("solves a rectangle from its dimensions", () => {
    const s = solveSketch(rect);
    expect(s.ok).toBe(true);
    expect(s.freedom).toBe(0);
    const near = (a: number, b: number) => expect(a).toBeCloseTo(b, 5);
    near(s.points[2]![0], 40);
    near(s.points[2]![1], 25);
    near(s.points[3]![0], 0);
    near(s.points[3]![1], 25);
  });

  it("reports freedom when a dimension is missing", () => {
    const loose = { ...rect, constraints: rect.constraints.slice(0, 6) };
    const s = solveSketch(loose);
    expect(s.freedom).toBeGreaterThan(0);
  });

  it("flags constraints that contradict", () => {
    const bad: SketchSpec = { ...rect, constraints: [...rect.constraints,
      { type: "distance", a: 0, b: 2, value: 10 }] };
    expect(solveSketch(bad).ok).toBe(false);
  });

  it("solves angle, equal and perpendicular constraints", () => {
    const tri: SketchSpec = {
      points: [[0, 0], [9, 1], [4, 8]],
      outline: [0, 1, 2],
      constraints: [
        { type: "fix", p: 0, at: [0, 0] },
        { type: "horizontal", a: 0, b: 1 },
        { type: "distance", a: 0, b: 1, value: 10 },
        { type: "equal", a: 0, b: 2, c: 1, d: 2 },
        { type: "perpendicular", a: 0, b: 2, c: 1, d: 2 },
      ],
    };
    const s = solveSketch(tri);
    expect(s.ok).toBe(true);
    expect(s.points[2]![0]).toBeCloseTo(5, 4);
    expect(Math.abs(s.points[2]![1])).toBeCloseTo(5, 4);
  });
});
