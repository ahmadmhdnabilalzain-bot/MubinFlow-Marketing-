// The scroll starter's words stay readable over any scene: black or
// white, chosen from the frame's own pixels under them, with no plate.
import path from "node:path";
import { describe, expect, it } from "vitest";
const INK = path.resolve(import.meta.dirname, "../../../skills",
  "web-developer/templates/cap-scrollseq-starter/src/ink.js");
const { coverRegion, inkFor } = await import(INK);

const flat = (...greys: number[]) => Uint8ClampedArray.from(
  greys.flatMap((g) => [g, g, g, 255]));

describe("the ink over a frame", () => {
  it("is white on a dark scene and black on a light one", () => {
    for (const g of [0, 20, 90]) {
      expect(inkFor(flat(g, g)).ink).toBe("#fff");
    }
    for (const g of [140, 220, 255]) {
      expect(inkFor(flat(g, g)).ink).toBe("#000");
    }
  });
  it("reaches 4.5 to 1 on any flat ground", () => {
    for (let g = 0; g < 256; g++) {
      expect(inkFor(flat(g)).ratio, `grey ${g}`).toBeGreaterThan(4.5);
    }
  });
  it("answers for the worst part, not the average", () => {
    // mostly dark with a bright patch: the ratio says so
    expect(inkFor(flat(...Array(8).fill(10), 250, 250)).ratio)
      .toBeLessThan(2);
  });
});

describe("the part of a frame under an element", () => {
  it("follows the cover fit: a wide frame on a tall screen", () => {
    // 200 x 100 covering 100 x 100 shows the middle 100 columns
    expect(coverRegion({ width: 200, height: 100 },
      { width: 100, height: 100 }, { x: 0, y: 50, width: 40, height: 20 }))
      .toEqual({ x: 50, y: 50, width: 40, height: 20 });
  });
});
