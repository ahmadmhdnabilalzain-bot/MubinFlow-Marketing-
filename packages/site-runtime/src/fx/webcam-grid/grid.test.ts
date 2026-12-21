import { describe, expect, it } from "vitest";
import { cellPx, drawGrid, gridFor, quantise, reflectionAlpha,
  reflectRows, sampleGrid, type Ctx } from "./grid";

const rgba = (px: number[][]) => Uint8ClampedArray.from(
  px.flatMap(([r, g, b]) => [r!, g!, b!, 255]));

describe("sampleGrid", () => {
  it("averages each block of the frame", () => {
    // 4 x 2 frame, 2 x 1 grid: left block 0 and 100, right 200 and 40.
    const f = rgba([[0, 0, 0], [100, 100, 100], [200, 0, 0], [40, 0, 0],
      [0, 0, 0], [100, 100, 100], [200, 0, 0], [40, 0, 0]]);
    const c = sampleGrid(f, 4, 2, { cols: 2, rows: 1 }, false);
    expect(Array.from(c)).toEqual([50, 50, 50, 120, 0, 0]);
  });
  it("mirrors left to right like a mirror", () => {
    const f = rgba([[255, 0, 0], [0, 0, 255]]);
    const c = sampleGrid(f, 2, 1, { cols: 2, rows: 1 }, true);
    expect(Array.from(c)).toEqual([0, 0, 255, 255, 0, 0]);
  });
  it("quantise gives a few tones and keeps the ends", () => {
    const q = quantise(Uint8ClampedArray.from([0, 100, 255]), 4);
    expect(Array.from(q)).toEqual([0, 85, 255]);
  });
});

describe("grid size and reflection", () => {
  it("coarser cells on a phone or a weak device", () => {
    const e = { reducedMotion: false, coarsePointer: false, saveData: false,
      webgl: true, lowMemory: false, width: 1440, dpr: 1 };
    expect(cellPx(e)).toBe(14);
    expect(cellPx({ ...e, width: 375 })).toBe(12);
    expect(cellPx({ ...e, lowMemory: true })).toBe(18);
  });
  it("keeps 4:3 and caps the cell count", () => {
    expect(gridFor(720, 12)).toEqual({ cols: 60, rows: 45 });
    expect(gridFor(5000, 10).cols).toBe(96);
    expect(gridFor(10, 14).cols).toBe(8);
  });
  it("the reflection fades from the edge to nothing", () => {
    const a = [0, 1, 2, 3].map((k) => reflectionAlpha(k, 4));
    expect(a[0]).toBeCloseTo(0.45);
    for (let i = 1; i < a.length; i++) expect(a[i]!).toBeLessThan(a[i - 1]!);
    expect(reflectionAlpha(4, 4)).toBe(0);
    expect(reflectionAlpha(0, 0)).toBe(0);
  });
});

function recorder() {
  const calls: { a: number; fill: string }[] = [];
  const ctx = { fillStyle: "", globalAlpha: 1, clearRect() {},
    fillRect() { calls.push({ a: ctx.globalAlpha, fill: String(ctx.fillStyle)
    }); } };
  return { ctx: ctx as Ctx, calls };
}

describe("drawGrid", () => {
  it("draws one square a cell, a faded echo under it, and resets alpha", () => {
    const spec = { cols: 4, rows: 4 }, echo = reflectRows(4);
    const cells = new Uint8ClampedArray(48).fill(200);
    const { ctx, calls } = recorder();
    drawGrid(ctx, cells, spec, { w: 80, h: 80 }, { reflect: true });
    expect(calls.length).toBe(1 + 16 + echo * 4);
    const echoes = calls.slice(17);
    expect(echoes.every((c) => c.a < 0.5 && c.a > 0)).toBe(true);
    expect(ctx.globalAlpha).toBe(1);
  });
  it("draws no echo when reflection is off", () => {
    const { ctx, calls } = recorder();
    drawGrid(ctx, new Uint8ClampedArray(48), { cols: 4, rows: 4 },
      { w: 80, h: 60 });
    expect(calls.length).toBe(17);
  });
});
