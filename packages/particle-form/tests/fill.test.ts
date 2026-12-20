import { describe, expect, it } from "vitest";
import { flattenPath } from "../src/path";
import { insideShape, samplePoints } from "../src/fill";

const square = flattenPath("M0 0 L100 0 L100 100 L0 100 Z");
const ring = flattenPath(
  "M0 0 L100 0 L100 100 L0 100 Z M30 30 L30 70 L70 70 L70 30 Z");

describe("samplePoints", () => {
  it("returns exactly the count asked, all inside", () => {
    const p = samplePoints(square, { count: 500, edgeShare: 0.3 });
    expect(p).toHaveLength(500);
    for (const q of p) {
      expect(q.x).toBeGreaterThanOrEqual(-0.001);
      expect(q.x).toBeLessThanOrEqual(100.001);
      expect(q.y).toBeGreaterThanOrEqual(-0.001);
      expect(q.y).toBeLessThanOrEqual(100.001);
    }
  });

  it("puts the edge share on the outline", () => {
    const p = samplePoints(square, { count: 400, edgeShare: 0.25 });
    const edge = p.filter((q) => Math.min(q.x, q.y,
      100 - q.x, 100 - q.y) < 0.01);
    expect(edge.length).toBeGreaterThanOrEqual(95);
    expect(edge.length).toBeLessThanOrEqual(130);
  });

  it("leaves a hole empty", () => {
    const p = samplePoints(ring, { count: 800, edgeShare: 0 });
    expect(p.filter((q) => q.x > 32 && q.x < 68 && q.y > 32
      && q.y < 68)).toHaveLength(0);
    expect(insideShape(ring, 50, 50)).toBe(false);
    expect(insideShape(ring, 10, 50)).toBe(true);
  });

  it("spreads over all four quadrants", () => {
    const p = samplePoints(square, { count: 400, edgeShare: 0 });
    const q = [0, 0, 0, 0];
    for (const a of p) q[(a.x > 50 ? 1 : 0) + (a.y > 50 ? 2 : 0)]!++;
    for (const n of q) expect(n).toBeGreaterThan(70);
  });

  it("repeats for one seed and differs for another", () => {
    const a = samplePoints(square, { count: 200, seed: 7 });
    const b = samplePoints(square, { count: 200, seed: 7 });
    const c = samplePoints(square, { count: 200, seed: 8 });
    expect(b).toEqual(a);
    expect(c).not.toEqual(a);
  });

  it("walks an open path in stroke mode", () => {
    const line = flattenPath("M0 0 L100 0 L100 50");
    const p = samplePoints(line, { count: 90, mode: "stroke" });
    expect(p).toHaveLength(90);
    for (const q of p) expect(q.x === 100 || q.y === 0
      || Math.abs(q.y) < 0.01).toBe(true);
  });

  it("says so when a path has no area to fill", () => {
    const line = flattenPath("M0 0 L100 0");
    expect(() => samplePoints(line, { count: 50 }))
      .toThrow(/no area/);
  });

  it("refuses a count below one", () => {
    expect(() => samplePoints(square, { count: 0 })).toThrow(/count/);
  });
});
