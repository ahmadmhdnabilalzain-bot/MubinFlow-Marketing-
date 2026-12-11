import { describe, expect, it } from "vitest";
import { BAG, bounds, buildBag, halfWidth, bulge } from "../src/bag-model";

const bag = buildBag();

describe("the bag model", () => {
  it("has four parts: kraft, label, valve, origin", () => {
    expect(bag.map((m) => m.name))
      .toEqual(["kraft", "label", "valve", "origin"]);
  });
  it("is the size it says it is", () => {
    const { min, max } = bounds(bag);
    expect(min[1]).toBeCloseTo(0, 2);
    expect(max[1]).toBeCloseTo(BAG.height, 2);
    expect(max[0] - min[0]).toBeGreaterThan(0.9);
    expect(max[0] - min[0]).toBeLessThan(1.05);
    expect(max[2] - min[2]).toBeGreaterThan(0.3);
    expect(max[2] - min[2]).toBeLessThan(0.5);
  });
  it("has valid indices, unit normals and no NaN", () => {
    for (const m of bag) {
      const n = m.positions.length / 3;
      expect(m.normals.length).toBe(m.positions.length);
      expect(m.uvs.length / 2).toBe(n);
      expect(Math.max(...m.indices)).toBeLessThan(n);
      expect(m.indices.length % 3).toBe(0);
      for (let i = 0; i < m.positions.length; i++) {
        expect(Number.isFinite(m.positions[i])).toBe(true);
      }
      for (let i = 0; i < m.normals.length; i += 3) {
        const l = Math.hypot(m.normals[i]!, m.normals[i + 1]!,
          m.normals[i + 2]!);
        expect(l).toBeGreaterThan(0.99);
        expect(l).toBeLessThan(1.01);
      }
    }
  });
  it("stays within a phone-friendly triangle count", () => {
    const tris = bag.reduce((a, m) => a + m.indices.length / 3, 0);
    expect(tris).toBeLessThan(20000);
  });
  it("presses flat at the top and bellies at the base", () => {
    expect(bulge(0.2)).toBeGreaterThan(0.6);
    expect(bulge(0.98)).toBeLessThan(0.1);
    expect(halfWidth(1)).toBeLessThan(halfWidth(0));
  });
  it("puts the origin card on the back, reading the right way round", () => {
    const o = bag[3]!;
    for (let i = 2; i < o.positions.length; i += 3) {
      expect(o.positions[i]).toBeLessThan(0);
    }
    // u grows towards -x, so uv.x grows as x falls: it is not mirrored.
    const first = o.positions[0]!, last = o.positions[14 * 3]!;
    expect(o.uvs[0]).toBe(0);
    expect(o.uvs[14 * 2]).toBe(1);
    expect(first).toBeGreaterThan(last);
  });
  it("faces every normal out of the bag", () => {
    for (const idx of [1, 3]) {
      const m = bag[idx]!;
      const sign = idx === 1 ? 1 : -1;
      for (let i = 2; i < m.normals.length; i += 3) {
        expect(m.normals[i]! * sign).toBeGreaterThan(0);
      }
    }
  });
  it("keeps the label on the front of the bag", () => {
    const label = bag[1]!;
    for (let i = 2; i < label.positions.length; i += 3) {
      expect(label.positions[i]).toBeGreaterThan(0);
    }
  });
});
