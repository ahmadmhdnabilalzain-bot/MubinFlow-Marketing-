import { describe, expect, it } from "vitest";
import { stillCells } from "./still";

describe("still picture", () => {
  const spec = { cols: 48, rows: 36 };
  it("is the same every time and fills every cell", () => {
    const a = stillCells(spec), b = stillCells(spec);
    expect(a.length).toBe(48 * 36 * 3);
    expect(Array.from(a)).toEqual(Array.from(b));
  });
  it("has a sky, a warm horizon and a dark skyline", () => {
    const c = stillCells(spec);
    const px = (col: number, row: number) => {
      const k = (row * spec.cols + col) * 3;
      return [c[k]!, c[k + 1]!, c[k + 2]!];
    };
    const top = px(2, 0), horizon = px(2, 16);
    expect(top[2]!).toBeGreaterThan(top[0]!);
    expect(horizon[0]!).toBeGreaterThan(top[0]!);
    const base = px(3, 35);
    expect(base[0]! + base[1]! + base[2]!).toBeLessThan(
      top[0]! + top[1]! + top[2]!);
  });
});
