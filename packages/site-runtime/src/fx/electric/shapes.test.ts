import { describe, expect, it } from "vitest";
import { borderPoints } from "./border";
import { outlinePoints } from "./outline";

describe("borderPoints", () => {
  it("is deterministic for a seed and time", () => {
    expect(borderPoints(300, 200, 16, 5, 0.4, 4))
      .toEqual(borderPoints(300, 200, 16, 5, 0.4, 4));
  });
  it("moves with time but stays within the amplitude", () => {
    const a = borderPoints(300, 200, 16, 5, 0, 4);
    const b = borderPoints(300, 200, 16, 5, 1.3, 4);
    expect(a).not.toEqual(b);
    const flat = borderPoints(300, 200, 16, 5, 0, 0);
    a.forEach((p, i) => {
      expect(Math.hypot(p.x - flat[i]!.x, p.y - flat[i]!.y))
        .toBeLessThanOrEqual(4.0001);
    });
  });
  it("with zero amplitude traces the box", () => {
    for (const p of borderPoints(300, 200, 16, 5, 0, 0)) {
      expect(p.x).toBeGreaterThanOrEqual(-0.001);
      expect(p.x).toBeLessThanOrEqual(300.001);
      expect(p.y).toBeGreaterThanOrEqual(-0.001);
      expect(p.y).toBeLessThanOrEqual(200.001);
    }
  });
});

describe("outlinePoints", () => {
  const tri = [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 50, y: 80 }];
  it("follows any closed shape and is deterministic", () => {
    const a = outlinePoints(tri, 9, 0.2, 3);
    expect(a).toEqual(outlinePoints(tri, 9, 0.2, 3));
    expect(a.length).toBeGreaterThan(20);
  });
  it("with zero amplitude stays on the edges", () => {
    for (const p of outlinePoints(tri, 9, 0.2, 0)) {
      const onBase = Math.abs(p.y) < 0.001;
      const onLeft = Math.abs(p.x * 80 - p.y * 50) < 0.5;
      const onRight = Math.abs((100 - p.x) * 80 - p.y * 50) < 0.5;
      expect(onBase || onLeft || onRight).toBe(true);
    }
  });
});
