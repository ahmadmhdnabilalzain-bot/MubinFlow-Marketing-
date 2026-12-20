import { describe, expect, it } from "vitest";
import { marketingRaster } from "@payroll/marketing-image-effects";
import {
  FrameHistory, motionTrace, slitScanTime, tapeGhost, VIDEO_FX_PRESETS,
} from "../src";

const flat = (w: number, h: number, v: number) => {
  const r = marketingRaster(w, h);
  for (let i = 0; i < r.data.length; i += 4) {
    r.data[i] = v; r.data[i + 1] = v; r.data[i + 2] = v; r.data[i + 3] = 1;
  }
  return r;
};

describe("FrameHistory", () => {
  it("holds the newest first and clamps to the oldest", () => {
    const h = new FrameHistory(3);
    [0.1, 0.2, 0.3, 0.4].forEach((v) => h.push(flat(2, 2, v)));
    expect(h.size).toBe(3);
    expect(h.get(0).data[0]).toBeCloseTo(0.4);
    expect(h.get(2).data[0]).toBeCloseTo(0.2);
    expect(h.get(9).data[0]).toBeCloseTo(0.2);
  });
  it("refuses a depth below one", () => {
    expect(() => new FrameHistory(0)).toThrow();
  });
});

describe("slitScanTime", () => {
  it("reads each column from a later frame back in time", () => {
    const h = new FrameHistory(5);
    for (let v = 1; v <= 5; v++) h.push(flat(5, 1, v / 10));
    const out = slitScanTime(h, { frames: 5, axis: "columns" });
    const col = (x: number) => out.data[x * 4];
    expect(col(0)).toBeCloseTo(0.5);
    expect(col(4)).toBeCloseTo(0.1);
    expect(col(0)).toBeGreaterThan(col(2) ?? 0);
  });
  it("uses the oldest frame held while the clip is young", () => {
    const h = new FrameHistory(5);
    h.push(flat(5, 1, 0.7));
    const out = slitScanTime(h, { frames: 5, axis: "columns" });
    expect(out.data[4 * 4]).toBeCloseTo(0.7);
  });
});

describe("motionTrace", () => {
  const tint = [1, 0, 0] as const;
  const o = { decay: 0.5, gain: 1.5, tint };
  it("leaves a still picture alone", () => {
    const a = flat(4, 4, 0.3);
    const out = motionTrace(a, a, new Float32Array(16), o);
    expect(out.data[0]).toBeCloseTo(0.3);
  });
  it("lights what moved, and keeps a fading trail", () => {
    const dark = flat(4, 4, 0), light = flat(4, 4, 0.5);
    const trail = new Float32Array(16);
    const hit = motionTrace(light, dark, trail, o);
    expect(hit.data[0]).toBeGreaterThan(0.8);
    const after = motionTrace(light, light, trail, o);
    expect(after.data[0]).toBeGreaterThan(0.5);
    expect(after.data[0]).toBeLessThan(hit.data[0] ?? 1);
  });
});

describe("tapeGhost", () => {
  it("holds part of the last frame, shifted sideways", () => {
    const now = flat(4, 1, 0), last = marketingRaster(4, 1);
    for (let x = 0; x < 4; x++) last.data[x * 4] = x === 1 ? 1 : 0;
    const out = tapeGhost(now, last, 0.5, 1);
    expect(out.data[2 * 4]).toBeCloseTo(0.5);
    expect(out.data[1 * 4]).toBeCloseTo(0);
  });
});

describe("presets", () => {
  it("name the three moves and the image preset each runs", () => {
    expect(Object.keys(VIDEO_FX_PRESETS).sort())
      .toEqual(["slit-scan", "trace", "vhs"]);
    expect(VIDEO_FX_PRESETS.vhs?.imageSlug).toBe("vhs-tracking");
  });
});
