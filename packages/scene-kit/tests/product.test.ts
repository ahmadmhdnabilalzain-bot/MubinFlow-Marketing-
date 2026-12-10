import { describe, expect, it } from "vitest";
import { bounds, surfaceArea } from "../src/render/mesh";
import { buildProduct } from "../src/render/product";
import { SpecError } from "../src/render/spec";

const mm = (n: number) => n / 1000;

describe("product from dimensions", () => {
  it("makes a box of exactly the stated size", () => {
    const p = buildProduct({ kind: "box", widthMm: 120, depthMm: 80,
      heightMm: 200 });
    const b = bounds(p.mesh.vertices);
    expect(b.size[0]).toBeCloseTo(mm(120), 9);
    expect(b.size[1]).toBeCloseTo(mm(80), 9);
    expect(b.size[2]).toBeCloseTo(mm(200), 9);
    const area = 2 * (0.12 * 0.08 + 0.12 * 0.2 + 0.08 * 0.2);
    expect(surfaceArea(p.mesh)).toBeCloseTo(area, 9);
  });

  it("makes a bottle with its height and body diameter", () => {
    const p = buildProduct({ kind: "bottle", heightMm: 220,
      bodyDiameterMm: 70, neckDiameterMm: 26, neckHeightMm: 30,
      shoulderHeightMm: 30, capHeightMm: 18 });
    const b = bounds(p.mesh.vertices);
    expect(b.size[2]).toBeCloseTo(0.22, 9);
    expect(b.size[0]).toBeCloseTo(0.07, 3);
    expect(b.min[2]).toBeCloseTo(0, 9);
  });

  it("makes a cylinder", () => {
    const p = buildProduct({ kind: "cylinder", diameterMm: 60,
      heightMm: 100 });
    const b = bounds(p.mesh.vertices);
    expect(b.size[2]).toBeCloseTo(0.1, 9);
    expect(b.size[0]).toBeCloseTo(0.06, 4);
  });

  it("extrudes a solved sketch (an L-shaped bracket)", () => {
    const p = buildProduct({ kind: "sketch", depthMm: 10, sketch: {
      points: [[0, 0], [58, 1], [61, 11], [9, 9], [11, 48], [0, 52]],
      outline: [0, 1, 2, 3, 4, 5],
      constraints: [
        { type: "fix", p: 0, at: [0, 0] },
        { type: "horizontal", a: 0, b: 1 },
        { type: "distance", a: 0, b: 1, value: 60 },
        { type: "vertical", a: 1, b: 2 },
        { type: "distance", a: 1, b: 2, value: 10 },
        { type: "horizontal", a: 2, b: 3 },
        { type: "distance", a: 2, b: 3, value: 50 },
        { type: "vertical", a: 3, b: 4 },
        { type: "distance", a: 3, b: 4, value: 40 },
        { type: "horizontal", a: 4, b: 5 },
        { type: "distance", a: 4, b: 5, value: 10 },
        { type: "vertical", a: 5, b: 0 },
      ] } });
    expect(p.freedom).toBe(0);
    const b = bounds(p.mesh.vertices);
    expect(b.size[0]).toBeCloseTo(0.06, 6);
    expect(b.size[1]).toBeCloseTo(0.05, 6);
    expect(b.size[2]).toBeCloseTo(0.01, 9);
  });

  it("refuses sizes that are not above zero", () => {
    expect(() => buildProduct({ kind: "box", widthMm: 0, depthMm: 1,
      heightMm: 1 })).toThrow(SpecError);
  });
});
