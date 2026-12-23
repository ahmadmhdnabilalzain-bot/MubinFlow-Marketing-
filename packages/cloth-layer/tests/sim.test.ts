// The sheet: gravity, wind, pins and the pointer's folds.
import { describe, expect, it } from "vitest";
import { createCloth, lowest, resetCloth, settle, stepCloth }
  from "../src/index";
import type { ClothOptions, PointerInput } from "../src/index";

const base: ClothOptions = { cols: 13, rows: 9, width: 240, height: 160 };
const y = (c: ReturnType<typeof createCloth>, i: number, j: number) =>
  c.pos[(j * c.cols + i) * 3 + 1]!;
const x = (c: ReturnType<typeof createCloth>, i: number, j: number) =>
  c.pos[(j * c.cols + i) * 3]!;
const z = (c: ReturnType<typeof createCloth>, i: number, j: number) =>
  c.pos[(j * c.cols + i) * 3 + 2]!;

describe("gravity", () => {
  it("lets a sheet hung from two corners droop between them", () => {
    const two: ClothOptions["pins"] = { points: [[0, 0], [12, 0]] };
    const hung = { ...base, pins: two, slack: 0.2 };
    const c = createCloth(hung);
    settle(c, 3);
    expect(y(c, 6, 0)).toBeGreaterThan(10);
    const taut = createCloth({ ...hung, slack: 0 });
    settle(taut, 3);
    expect(y(c, 6, 0)).toBeGreaterThan(y(taut, 6, 0) + 5);
  });
  it("drops an unpinned sheet", () => {
    const c = createCloth({ ...base, pins: "none" });
    const before = lowest(c);
    settle(c, 0.5);
    expect(lowest(c)).toBeGreaterThan(before + 20);
  });
  it("holds a hanging sheet within its own length", () => {
    const c = createCloth({ ...base, pins: "top" });
    settle(c, 4);
    expect(lowest(c)).toBeLessThan(base.height * 1.35);
    expect(Number.isFinite(lowest(c))).toBe(true);
  });
});

describe("pins", () => {
  it("keeps pinned points exactly where they were put", () => {
    const c = createCloth({ ...base, pins: "corners", slack: 0.1 });
    const corners = [[0, 0], [12, 0], [0, 8], [12, 8]] as const;
    const at = corners.map(([i, j]) => [x(c, i, j), y(c, i, j)]);
    settle(c, 2, 60, { x: 100, y: 80, vx: 400, vy: 200, radius: 90,
      push: 8 });
    corners.forEach(([i, j], k) => {
      expect(x(c, i, j)).toBe(at[k]![0]);
      expect(y(c, i, j)).toBe(at[k]![1]);
    });
  });
  it("accepts a list of grid points", () => {
    const c = createCloth({ ...base, pins: { points: [[3, 0], [9, 0]] } });
    expect(c.pinned.reduce((a, b) => a + b, 0)).toBe(2);
  });
  it("rejects a sheet too small to be one", () => {
    expect(() => createCloth({ ...base, cols: 1 })).toThrow();
  });
});

describe("wind", () => {
  it("blows a hanging sheet out of its plane and skews it", () => {
    const still = createCloth({ ...base, pins: "top" });
    const windy = createCloth({ ...base, pins: "top",
      wind: { x: 260, z: 380 } });
    settle(still, 3); settle(windy, 3);
    expect(z(windy, 6, 8)).toBeGreaterThan(z(still, 6, 8) + 20);
    expect(x(windy, 6, 8)).toBeGreaterThan(x(still, 6, 8) + 0.5);
  });
  it("varies with a gust over time", () => {
    const c = createCloth({ ...base, pins: "top",
      wind: { x: 0, z: 300, gust: 0.9 } });
    const seen: number[] = [];
    for (let s = 0; s < 120; s++) {
      stepCloth(c, 1 / 60);
      if (s > 60) seen.push(z(c, 6, 8));
    }
    expect(Math.max(...seen) - Math.min(...seen)).toBeGreaterThan(1);
  });
});

describe("pointer folds", () => {
  const p: PointerInput = { x: 120, y: 90, vx: 500, vy: 0, radius: 70,
    push: 10 };
  it("pushes the sheet toward the viewer under the pointer", () => {
    const rest = createCloth({ ...base }), poked = createCloth({ ...base });
    settle(rest, 1.5); settle(poked, 1.5);
    for (let s = 0; s < 30; s++) stepCloth(poked, 1 / 60, p);
    expect(z(poked, 6, 5)).toBeGreaterThan(z(rest, 6, 5) + 3);
  });
  it("moves points near the pointer far more than distant ones", () => {
    const rest = createCloth({ ...base }), poked = createCloth({ ...base });
    for (let s = 0; s < 20; s++) {
      stepCloth(rest, 1 / 60); stepCloth(poked, 1 / 60, p);
    }
    const near = z(poked, 6, 5) - z(rest, 6, 5);
    const far = z(poked, 12, 8) - z(rest, 12, 8);
    expect(near).toBeGreaterThan(2);
    expect(Math.abs(far)).toBeLessThan(near * 0.4);
  });
  it("settles back after the pointer leaves", () => {
    const c = createCloth({ ...base });
    for (let s = 0; s < 40; s++) stepCloth(c, 1 / 60, p);
    const bumped = z(c, 6, 5);
    settle(c, 4);
    expect(Math.abs(z(c, 6, 5))).toBeLessThan(Math.abs(bumped));
  });
});

describe("reset", () => {
  it("puts every point back at rest", () => {
    const c = createCloth(base);
    settle(c, 1);
    resetCloth(c);
    expect(y(c, 6, 8)).toBe(base.height);
    expect(c.time).toBe(0);
  });
});
