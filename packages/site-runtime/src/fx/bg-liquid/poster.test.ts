import { describe, expect, it } from "vitest";
import { isBlank, posterFerro, posterMetaballs, BRASS,
  type Frame } from "./poster";
import { planBgLiquid } from "./index";
import type { Env } from "../../capabilities";

const env = (o: Partial<Env> = {}): Env => ({ reducedMotion: false,
  coarsePointer: false, saveData: false, webgl: true, lowMemory: false,
  width: 1440, dpr: 2, ...o });
const mean = (f: Frame) => {
  let s = 0;
  for (let i = 0; i < f.data.length; i += 4) {
    s += (f.data[i]! + f.data[i + 1]! + f.data[i + 2]!) / 3;
  }
  return s / (f.data.length / 4);
};

describe("poster frame for the still tier", () => {
  it("is drawn for metaballs and ferrofluid, opaque and not black", () => {
    for (const f of [posterMetaballs(160, 90), posterFerro(160, 90)]) {
      expect(f.data).toHaveLength(160 * 90 * 4);
      for (let i = 3; i < f.data.length; i += 4) {
        expect(f.data[i]).toBe(255);
      }
      expect(isBlank(f)).toBe(false);
      expect(mean(f)).toBeGreaterThan(8);
    }
  });
  it("shows the blobs as well as the ground: the frame has a lit range", () => {
    const f = posterMetaballs(160, 90);
    let lo = 255, hi = 0;
    for (let i = 0; i < f.data.length; i += 4) {
      lo = Math.min(lo, f.data[i]!); hi = Math.max(hi, f.data[i]!);
    }
    expect(hi - lo).toBeGreaterThan(80);
  });
  it("is the same every time (a recorded poster)", () => {
    expect(posterMetaballs(64, 36, BRASS, 7, 6).data)
      .toEqual(posterMetaballs(64, 36, BRASS, 7, 6).data);
  });
  it("is chosen for reduced motion, a data saver and no WebGL2", () => {
    expect(planBgLiquid(env({ reducedMotion: true }), true).mode)
      .toBe("still");
    expect(planBgLiquid(env({ saveData: true }), true).mode)
      .toBe("fallback");
    expect(planBgLiquid(env({ webgl: false }), false).mode)
      .toBe("fallback");
    expect(planBgLiquid(env(), false).mode).toBe("fallback");
    expect(planBgLiquid(env(), true).mode).toBe("live");
    expect(planBgLiquid(env({ width: 375 }), true).blobs).toBe(4);
  });
});

describe("black frames are caught", () => {
  it("names an all-black or all-clear frame as blank", () => {
    const black: Frame = { width: 4, height: 4,
      data: new Uint8ClampedArray(64).map((_, i) => (i % 4 === 3 ? 255 : 0)) };
    expect(isBlank(black)).toBe(true);
    expect(isBlank({ width: 4, height: 4,
      data: new Uint8ClampedArray(64) })).toBe(true);
  });
});
