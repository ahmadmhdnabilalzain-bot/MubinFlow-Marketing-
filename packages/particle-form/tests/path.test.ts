import { describe, expect, it } from "vitest";
import { boundsOf, flattenPath } from "../src/path";

const near = (a: number, b: number, e = 0.5) =>
  expect(Math.abs(a - b)).toBeLessThanOrEqual(e);

describe("flattenPath", () => {
  it("reads a closed square", () => {
    const c = flattenPath("M0 0 L100 0 L100 100 L0 100 Z");
    expect(c).toHaveLength(1);
    expect(c[0]!.closed).toBe(true);
    expect(boundsOf(c)).toEqual({ x0: 0, y0: 0, x1: 100, y1: 100 });
  });

  it("treats relative commands like absolute ones", () => {
    const a = flattenPath("M10 10 L60 10 L60 60 L10 60 Z");
    const r = flattenPath("m10 10 l50 0 l0 50 h-50 z");
    expect(boundsOf(r)).toEqual(boundsOf(a));
  });

  it("repeats an implicit line after a move", () => {
    const c = flattenPath("M0 0 100 0 100 50");
    expect(c[0]!.pts).toHaveLength(3);
    expect(c[0]!.closed).toBe(false);
  });

  it("flattens four cubics into a circle", () => {
    const k = 27.6142;
    const d = `M50 0 C${50 + k} 0 100 ${50 - k} 100 50 `
      + `C100 ${50 + k} ${50 + k} 100 50 100 `
      + `C${50 - k} 100 0 ${50 + k} 0 50 `
      + `C0 ${50 - k} ${50 - k} 0 50 0 Z`;
    const b = boundsOf(flattenPath(d));
    near(b.x0, 0); near(b.y0, 0); near(b.x1, 100); near(b.y1, 100);
  });

  it("flattens quadratics, smooth curves and arcs", () => {
    const q = boundsOf(flattenPath("M0 0 Q50 100 100 0 T200 0"));
    near(q.x1, 200); expect(q.y1).toBeGreaterThan(40);
    const s = boundsOf(flattenPath("M0 0 C0 50 50 50 50 0 S100 -50 100 0"));
    near(s.x1, 100); expect(s.y0).toBeLessThan(-10);
    const a = boundsOf(flattenPath(
      "M0 50 A50 50 0 0 1 100 50 A50 50 0 0 1 0 50 Z"));
    near(a.x0, 0); near(a.y0, 0); near(a.x1, 100); near(a.y1, 100);
  });

  it("starts a second contour at each move", () => {
    const c = flattenPath("M0 0 L9 0 L9 9 Z M20 20 L30 20 L30 30 Z");
    expect(c).toHaveLength(2);
  });

  it("reads exponents and compact signs", () => {
    const b = boundsOf(flattenPath("M1e1 0L20-5l-5 1e1Z"));
    near(b.x0, 10, 0.01); near(b.x1, 20, 0.01);
    near(b.y0, -5, 0.01); near(b.y1, 5, 0.01);
  });

  it("refuses an unknown command and a short argument list", () => {
    expect(() => flattenPath("M0 0 X5 5")).toThrow(/unknown/);
    expect(() => flattenPath("M0 0 L5")).toThrow(/numbers/);
    expect(() => flattenPath("")).toThrow(/no drawing/);
  });
});
