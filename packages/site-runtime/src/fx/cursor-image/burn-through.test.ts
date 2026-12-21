import { describe, expect, it } from "vitest";
import type { Env } from "../../capabilities";
import { blendBurn, makeBurnMask } from "./burn-mask";
import { burnWanted, mountBurnThrough } from "./burn-through";
import { paperShare, renderVeil, type Raster } from "./veil";

const env = (o: Partial<Env> = {}): Env => ({
  reducedMotion: false, coarsePointer: false, saveData: false, webgl: true,
  lowMemory: false, width: 1440, dpr: 2, ...o,
});

// A warm gradient "photo": dark left, light right, with colour.
function photo(w = 96, h = 64): Raster {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, t = x / (w - 1);
    data[i] = 40 + 200 * t; data[i + 1] = 90 + 80 * t;
    data[i + 2] = 160 - 100 * t; data[i + 3] = 255;
  }
  return { data, width: w, height: h };
}
const INK: [number, number, number] = [17, 17, 20];
const PAPER: [number, number, number] = [244, 239, 230];

describe("veil", () => {
  it("is strictly two inks, in both modes", () => {
    for (const mode of ["halftone", "dither"] as const) {
      const v = renderVeil(photo(), { mode, cell: 4 });
      const seen = new Set<string>();
      for (let i = 0; i < v.data.length; i += 4) {
        seen.add(`${v.data[i]},${v.data[i + 1]},${v.data[i + 2]}`);
      }
      expect(seen.size, mode).toBe(2);
    }
  });
  it("keeps the tone: more paper where the picture is lighter", () => {
    for (const mode of ["halftone", "dither"] as const) {
      const v = renderVeil(photo(), { mode, cell: 4 });
      const left: Raster = { ...v, width: 24, height: 64,
        data: crop(v, 0, 24) };
      const right: Raster = { ...v, width: 24, height: 64,
        data: crop(v, 72, 24) };
      expect(paperShare(right, PAPER), mode)
        .toBeGreaterThan(paperShare(left, PAPER) + 0.15);
    }
  });
  it("is the same every time it runs", () => {
    const a = renderVeil(photo(), { mode: "dither", cell: 3 });
    const b = renderVeil(photo(), { mode: "dither", cell: 3 });
    expect(Buffer.from(a.data).equals(Buffer.from(b.data))).toBe(true);
  });
});

function crop(r: Raster, x0: number, w: number): Uint8ClampedArray {
  const out = new Uint8ClampedArray(w * r.height * 4);
  for (let y = 0; y < r.height; y++) for (let x = 0; x < w; x++) {
    const s = (y * r.width + x0 + x) * 4, d = (y * w + x) * 4;
    for (let c = 0; c < 4; c++) out[d + c] = r.data[s + c]!;
  }
  return out;
}

describe("burn mask", () => {
  it("burns a soft disc: full at the centre, nothing far away", () => {
    const m = makeBurnMask(200, 100);
    m.burn(100, 50, 24);
    expect(m.at(100, 50)).toBeGreaterThan(0.9);
    expect(m.at(10, 10)).toBe(0);
    expect(m.at(100, 50)).toBeGreaterThan(m.at(118, 50));
  });
  it("burns along a swipe with no gaps", () => {
    const m = makeBurnMask(300, 60);
    m.burnLine(20, 30, 280, 30, 14);
    for (let x = 20; x <= 280; x += 5) {
      expect(m.at(x, 30), `x=${x}`).toBeGreaterThan(0.5);
    }
  });
  it("is cleared whole on leave", () => {
    const m = makeBurnMask(200, 100);
    m.burnLine(0, 0, 200, 100, 30);
    expect(m.coverage()).toBeGreaterThan(0.05);
    m.clear();
    expect(m.coverage()).toBe(0);
    expect(m.at(100, 50)).toBe(0);
  });
  it("blends veil to colour through the mask, only inside the box", () => {
    const src = photo(), veil = renderVeil(src, { mode: "dither" });
    const m = makeBurnMask(src.width, src.height);
    m.burn(48, 32, 20);
    const out = new Uint8ClampedArray(src.data.length);
    out.set(veil.data);
    blendBurn(out, src.data, veil.data, m, src.width, src.height);
    const c = (32 * src.width + 48) * 4;
    for (let k = 0; k < 3; k++) { // colour at the centre, to a few levels
      expect(Math.abs(out[c + k]! - src.data[c + k]!)).toBeLessThan(8);
    }
    const f = (2 * src.width + 2) * 4;
    expect(Array.from(out.slice(f, f + 3)))
      .toEqual(Array.from(veil.data.slice(f, f + 3))); // veil far away
  });
});

describe("reduced motion", () => {
  it("wants no burn, so the colour picture is what shows", () => {
    expect(burnWanted(env({ reducedMotion: true }))).toBe(false);
    expect(burnWanted(env())).toBe(true);
  });
  it("refuses a stock or empty source before loading anything", async () => {
    const host = {} as HTMLElement;
    await expect(mountBurnThrough(host, "https://unsplash.com/x.jpg", env()))
      .rejects.toThrow(/stock/);
    await expect(mountBurnThrough(host, "", env())).rejects.toThrow();
  });
});

describe("paper share", () => {
  it("counts only the paper ink", () => {
    const r = renderVeil(photo(), { mode: "dither", ink: INK,
      paper: PAPER });
    const s = paperShare(r, PAPER);
    expect(s).toBeGreaterThan(0.2);
    expect(s).toBeLessThan(0.9);
  });
});

describe("the slow step-down", () => {
  it("holds while frames are slow and lets go after the hold", async () => {
    const { stepDown, SLOW_HOLD_MS } = await import("./burn-through");
    expect(stepDown(1000, 1000 + SLOW_HOLD_MS - 1)).toBe(true);
    expect(stepDown(1000, 1000 + SLOW_HOLD_MS)).toBe(false);
    expect(stepDown(null, 5)).toBe(false);
  });
});
