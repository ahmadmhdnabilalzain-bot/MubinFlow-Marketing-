// Covers with a picture: the lockup keeps its safe box and its contrast
// whatever the photograph is, and a scrim that is too thin is caught.
import { describe, expect, it } from "vitest";
import { COVERS } from "../src/covers";
import { coverFit, coverPhotoFiles, scrim, SCRIM, weakShare }
  from "../src/cover-photo";
import { groundHex } from "../src/svg";
import { coverLayers } from "../src/covers";
import { parseIdentity } from "../src";
import type { Image } from "../src/raster";
import { sidra } from "./brands";

const id = parseIdentity(sidra);
const flat = (v: number, w = 400, h = 300): Image => ({ w, h,
  data: new Uint8Array(w * h * 4).fill(v) });

describe("covers with a picture", () => {
  it("holds contrast on the brightest possible photograph", () => {
    const files = coverPhotoFiles(id, flat(255));
    expect(files).toHaveLength(COVERS.length);
    for (const f of files) for (const c of f.checks) {
      expect(c.ok, c.detail.join()).toBe(true);
    }
  });

  it("catches a scrim too thin to carry the lockup", () => {
    const c = COVERS[1]!, paper = groundHex(id, "colour");
    const { box } = coverLayers(id, c, "reversed");
    const white = coverFit(flat(255), c.w, c.h);
    expect(weakShare(white, c, paper, box)).toBeGreaterThan(0.5);
    const ok = scrim(white, groundHex(id, "reversed"), c);
    expect(weakShare(ok, c, paper, box)).toBeLessThanOrEqual(0.005);
    expect(SCRIM.inside).toBeGreaterThan(0.7);
  });

  it("fits a picture of another shape without stretching", () => {
    const im = coverFit(flat(10, 1000, 1000), 1584, 396);
    expect(im.w).toBe(1584);
    expect(im.data[3]).toBe(255);
  });
});
