import { describe, expect, it } from "vitest";
import { formFromPath } from "../src/form";

const STAR = "M50 0 L61 35 L98 35 L68 57 L79 91 L50 70 L21 91 L32 57 "
  + "L2 35 L39 35 Z";

describe("formFromPath", () => {
  it("fits any path into the box, whole and centred", () => {
    const s = formFromPath(STAR, { width: 600, height: 300, count: 900 });
    expect(s.count).toBe(900);
    expect(s.home).toHaveLength(1800);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let i = 0; i < s.home.length; i += 2) {
      x0 = Math.min(x0, s.home[i]!); x1 = Math.max(x1, s.home[i]!);
      y0 = Math.min(y0, s.home[i + 1]!); y1 = Math.max(y1, s.home[i + 1]!);
    }
    expect(x0).toBeGreaterThanOrEqual(0); expect(x1).toBeLessThanOrEqual(600);
    expect(y0).toBeGreaterThanOrEqual(0); expect(y1).toBeLessThanOrEqual(300);
    expect(Math.abs((x0 + x1) / 2 - 300)).toBeLessThan(6);
    expect(Math.abs((y0 + y1) / 2 - 150)).toBeLessThan(6);
  });

  it("keeps the path's own proportions", () => {
    const s = formFromPath("M0 0 L200 0 L200 50 L0 50 Z",
      { width: 400, height: 400, count: 600 });
    const w = s.box.x1 - s.box.x0, h = s.box.y1 - s.box.y0;
    expect(w / h).toBeCloseTo(4, 1);
  });

  it("reaches the outline's extremes on every side", () => {
    const s = formFromPath(STAR, { width: 500, height: 500, count: 1200 });
    const span = s.box.x1 - s.box.x0;
    for (const g of Object.values(s.gap)) {
      expect(g).toBeLessThanOrEqual(span * 0.03);
    }
  });

  it("is the same path wherever it sits in its own space", () => {
    const moved = STAR.replace(/L?(\d+) (\d+)/g, (m, x, y) =>
      `${m[0] === "L" ? "L" : ""}${Number(x) + 1000} ${Number(y) + 2000}`);
    const a = formFromPath(STAR, { width: 400, height: 400, count: 300 });
    const b = formFromPath(moved, { width: 400, height: 400, count: 300 });
    for (const k of ["x0", "y0", "x1", "y1"] as const) {
      expect(Math.abs(a.box[k] - b.box[k])).toBeLessThan(0.01);
    }
    expect(Math.abs(a.home[10]! - b.home[10]!)).toBeLessThan(0.01);
  });
});
