import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  CELL_H, CELL_W, contactSheet, evenFrames, LABEL_H, SHEET_FRAMES,
  STRIP_H, STRIP_W,
} from "../src";
import { ff, meanLuma, threeShots, tmp } from "./media";

const size = (png: string) => {
  const b = readFileSync(png);
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
};

describe("contact sheet", () => {
  it("spreads 36 frames evenly, first and last included", () => {
    const f = evenFrames(180);
    expect(f).toHaveLength(SHEET_FRAMES);
    expect(f[0]).toBe(0);
    expect(f[35]).toBe(179);
    expect(f.every((n, i) => i === 0 || n > (f[i - 1] as number))).toBe(true);
  });
  it("refuses a clip shorter than the sheet", () => {
    expect(() => evenFrames(20)).toThrow(/fewer than the 36/);
  });
  it("writes a 6 by 6 sheet whose cells follow the clip", async () => {
    const dir = tmp();
    const src = join(dir, "ramp.mp4");
    ff(["-f", "lavfi", "-i", "color=c=black:s=320x180:r=30:d=6," +
      "geq=lum='N':cb=128:cr=128", "-pix_fmt", "yuv420p", "-crf", "0", src]);
    const r = await contactSheet(src, join(dir, "out"));
    expect(r.frames).toHaveLength(36);
    expect(r.strips).toHaveLength(0);
    const [w, h] = size(r.sheet);
    const pad = 2;
    expect(w).toBe(6 * CELL_W + 7 * pad);
    expect(h).toBe(6 * (CELL_H + LABEL_H) + 7 * pad);
    // Cell k sits at column k % 6, row floor(k / 6); the clip brightens
    // with its frame number, so the cells must brighten in step.
    const luma = [0, 7, 20, 35].map((k) => {
      const x = pad + (k % 6) * (CELL_W + pad) + 20;
      const y = pad + Math.floor(k / 6) * (CELL_H + LABEL_H + pad) + 20;
      const crop = join(dir, `c${k}.png`);
      ff(["-i", r.sheet, "-vf", `crop=8:8:${x}:${y}`, crop]);
      return meanLuma(crop, 0);
    });
    expect(luma[0]).toBeLessThan(20);
    expect(luma.every((v, i) => i === 0 || v > luma[i - 1]! + 15)).toBe(true);
  });
  it("writes a join strip for each cut", async () => {
    const dir = tmp();
    const src = join(dir, "cuts.mp4");
    const cuts = threeShots(src);
    const r = await contactSheet(src, join(dir, "out"));
    expect(r.strips.map((s) => s.seconds)).toEqual(cuts);
    const [w, h] = size(r.strips[0]!.path);
    expect(w).toBe(4 * STRIP_W + 5 * 2);
    expect(h).toBe(STRIP_H + LABEL_H + 4);
  });
});
