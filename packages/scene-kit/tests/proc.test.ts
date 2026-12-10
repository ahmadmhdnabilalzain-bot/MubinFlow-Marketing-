import { describe, expect, it } from "vitest";
import {
  archHeight, bounds, makeArcade, makeProps, makeRng, makeShip,
  makeSkyline, SHIP_PALETTE, toMtl, toObj, type Mesh,
} from "../src/textures/proc/index";

const sound = (m: Mesh) => {
  expect(m.faces.length).toBeGreaterThan(0);
  for (const v of m.verts) for (const c of v) expect(Number.isFinite(c))
    .toBe(true);
  for (const f of m.faces) {
    expect(f.idx.length).toBeGreaterThanOrEqual(3);
    for (const i of f.idx) {
      expect(i).toBeGreaterThanOrEqual(0);
      expect(i).toBeLessThan(m.verts.length);
    }
  }
};

describe("seeded random", () => {
  it("repeats for a seed, word or number, and differs between", () => {
    const a = makeRng("michael"), b = makeRng("michael"), c = makeRng(7);
    const xs = [a.next(), a.next()], ys = [b.next(), b.next()];
    expect(xs).toEqual(ys);
    expect(c.next()).not.toBe(xs[0]);
  });
  it("keeps ranges and picks inside their limits", () => {
    const r = makeRng(1);
    for (let i = 0; i < 200; i++) {
      expect(r.int(2, 4)).toBeGreaterThanOrEqual(2);
      expect(r.int(2, 4)).toBeLessThanOrEqual(4);
      expect(r.range(1, 2)).toBeLessThan(2);
    }
  });
});

describe("ship", () => {
  it("is the same for the same seed and different for another", () => {
    const a = makeShip({ seed: "souk" }), b = makeShip({ seed: "souk" });
    expect(toObj(a, "s")).toBe(toObj(b, "s"));
    expect(toObj(makeShip({ seed: "dune" }), "s")).not.toBe(toObj(a, "s"));
  });
  it("is a sound mesh across many seeds", () => {
    for (let i = 0; i < 40; i++) sound(makeShip({ seed: i }));
  });
  it("grows with its hull segments and detail", () => {
    const small = makeShip({ seed: 3, hullSegments: 2, detail: 0, lumps: 0 });
    const big = makeShip({ seed: 3, hullSegments: 10, detail: 2, lumps: 6 });
    expect(big.faces.length).toBeGreaterThan(small.faces.length * 3);
  });
  it("is as long as asked and has engines at the rear", () => {
    const m = makeShip({ seed: 5, length: 20, detail: 0, lumps: 0 });
    const b = bounds(m);
    expect(b.max[2] - b.min[2]).toBeGreaterThan(19);
    expect(m.faces.some((f) => f.mat === "engine")).toBe(true);
  });
  it("mirrors when symmetric: left and right match", () => {
    const m = makeShip({ seed: 9, symmetric: true, lumps: 3 });
    const near = (a: number[], b: number[]) =>
      Math.hypot(a[0]! + b[0]!, a[1]! - b[1]!, a[2]! - b[2]!) < 1e-6;
    const mirrored = m.verts.filter((v) => Math.abs(v[0]) > 0.01)
      .every((v) => m.verts.some((w) => near(v, w)));
    expect(mirrored).toBe(true);
  });
  it("uses only materials its palette defines", () => {
    const m = makeShip({ seed: 11, detail: 2 });
    for (const f of m.faces) expect(SHIP_PALETTE[f.mat]).toBeDefined();
  });
});

describe("skyline, arcade and props", () => {
  it("makes a skyline of the asked height and width", () => {
    const m = makeSkyline({ seed: 1, towers: 20, maxHeight: 150,
      width: 300 });
    sound(m);
    const b = bounds(m);
    expect(b.max[1]).toBeLessThanOrEqual(150.001);
    expect(b.max[0] - b.min[0]).toBeLessThanOrEqual(340);
  });
  it("adds a taller landmark when asked", () => {
    const a = bounds(makeSkyline({ seed: 2, maxHeight: 100 }));
    const b = bounds(makeSkyline({ seed: 2, maxHeight: 100,
      landmark: true }));
    expect(b.max[1]).toBeGreaterThan(a.max[1]);
  });
  it("shapes a pointed arch: highest in the middle, zero at the foot", () => {
    expect(archHeight(0, 3, 2)).toBeCloseTo(2, 5);
    expect(archHeight(1.5, 3, 2)).toBeCloseTo(0, 5);
    expect(archHeight(0.5, 3, 2)).toBeGreaterThan(archHeight(1, 3, 2));
    expect(archHeight(2, 3, 2)).toBe(0);
  });
  it("builds an arcade with an opening you can walk through", () => {
    const m = makeArcade({ seed: 4, arches: 3, span: 3, height: 5 });
    sound(m);
    expect(bounds(m).max[1]).toBeCloseTo(5, 3);
    // no wall slice crosses the open middle of the first arch
    const mid = 0 * 3.5 + 1.5;
    const blocked = m.faces.some((f) => f.idx.some((i) => {
      const v = m.verts[i]!;
      return Math.abs(v[0] - mid) < 0.05 && v[1] < 2.5;
    }));
    expect(blocked).toBe(false);
  });
  it("stacks props in the count asked, capped", () => {
    sound(makeProps({ seed: 1, count: 6 }));
    const many = makeProps({ seed: 1, count: 500 });
    expect(many.faces.length).toBeLessThan(40 * 3 * 16);
  });
});

describe("obj and mtl text", () => {
  it("lists every vertex and every face once, grouped by material", () => {
    const m = makeShip({ seed: 2 });
    const t = toObj(m, "ship");
    expect(t.split("\n").filter((l) => l.startsWith("v ")).length)
      .toBe(m.verts.length);
    expect(t.split("\n").filter((l) => l.startsWith("f ")).length)
      .toBe(m.faces.length);
    expect(t).toContain("mtllib ship.mtl");
  });
  it("writes a glow for emissive materials", () => {
    expect(toMtl(SHIP_PALETTE)).toMatch(/newmtl engine[\s\S]*Ke /);
  });
});
