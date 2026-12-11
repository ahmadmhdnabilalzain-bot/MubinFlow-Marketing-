import { describe, expect, it } from "vitest";
import { checkReference, deltaE, findSubject, hexToLab }
  from "../src/checks/reference-check";
import { makeRaster, type Raster } from "../src/textures/raster";

type Box = { x: number; y: number; w: number; h: number };

function scene(box: Box, colour: [number, number, number]): Raster {
  const r = makeRaster(64, 64);
  for (let i = 0; i < 64 * 64; i++) {
    r.data.set([240, 240, 235, 255], i * 4);
  }
  for (let y = box.y; y < box.y + box.h; y++) {
    for (let x = box.x; x < box.x + box.w; x++) {
      r.data.set([...colour, 255], (y * 64 + x) * 4);
    }
  }
  return r;
}

const GREEN: [number, number, number] = [47, 111, 94];
const ref = scene({ x: 20, y: 16, w: 24, h: 32 }, GREEN);

describe("reference check", () => {
  it("finds the subject box", () => {
    const s = findSubject(ref);
    expect(s.cx).toBeCloseTo(0.5, 2);
    expect(s.h).toBeCloseTo(0.5, 2);
  });
  it("passes a still that matches", () => {
    const r = checkReference(ref, ref, ["#2f6f5e"]);
    expect(r.differences).toEqual([]);
    expect(r.ok).toBe(true);
  });
  it("refuses a wrong brand colour with the colour named", () => {
    const red = scene({ x: 20, y: 16, w: 24, h: 32 }, [200, 40, 40]);
    const r = checkReference(red, ref, ["#2f6f5e"]);
    expect(r.ok).toBe(false);
    expect(r.differences[0]).toMatch(/brand colour #2f6f5e is missing/);
  });
  it("refuses a subject in the wrong place", () => {
    const off = scene({ x: 2, y: 2, w: 24, h: 32 }, GREEN);
    const r = checkReference(off, ref, ["#2f6f5e"]);
    expect(r.differences.join(" ")).toMatch(/centre is/);
  });
  it("refuses a subject that is too small", () => {
    const small = scene({ x: 28, y: 28, w: 8, h: 8 }, GREEN);
    const r = checkReference(small, ref, ["#2f6f5e"]);
    expect(r.differences.join(" ")).toMatch(/height is/);
  });
  it("refuses an empty frame: subject not found", () => {
    const empty = scene({ x: 0, y: 0, w: 0, h: 0 }, GREEN);
    const r = checkReference(empty, ref, []);
    expect(r.differences[0]).toMatch(/subject not found/);
  });
  it("measures colour distance sensibly", () => {
    expect(deltaE(hexToLab("#2f6f5e"), hexToLab("#2f6f5e"))).toBe(0);
    const wide = deltaE(hexToLab("#000000"), hexToLab("#ffffff"));
    expect(wide).toBeGreaterThan(90);
  });
});
