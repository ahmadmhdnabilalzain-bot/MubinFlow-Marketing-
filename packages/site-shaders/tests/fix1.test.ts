// w-effects-fix-1: the rebuilt orb and film each keep a rule a client
// can see. The orb is set in client zero's ink and gold, and its readout
// counts time; the film rests on its hero frame between hops and only
// then moves the strip.
import { describe, expect, it } from "vitest";
import { MARKETING_DEMOS } from "../src/demo";
import { chromiumPath, renderFrame, type Frame } from "../src/render";

const has = chromiumPath() !== null;
const spec = (n: string) => MARKETING_DEMOS.find((d) => d.name === n)!;

/** Mean absolute difference of the green channel over rows y0..y1
 * (counted from the bottom, as the read-back is) and columns x0..x1. */
function diff(a: Frame, b: Frame, y0: number, y1: number, x0 = 0,
  x1 = a.width): number {
  let s = 0, n = 0;
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const i = (y * a.width + x) * 4 + 1;
      s += Math.abs(a.rgba[i]! - b.rgba[i]!); n++;
    }
  }
  return s / n;
}

describe("the orb", () => {
  it("is set in client zero's ink and gold by default", () => {
    const h = spec("orb").hexes.map((x) => x.toLowerCase());
    expect(h).toContain("#10151c");
    expect(h).toContain("#f7c948");
  });
  it.skipIf(!has)("runs a timecode that counts: the readout row "
    + "changes between frames while the corner of the field is quiet",
  async () => {
    const size = { w: 200, h: 328 };
    const a = (await renderFrame("orb", spec("orb").hexes, size, 2))!;
    const b = (await renderFrame("orb", spec("orb").hexes, size, 2.5))!;
    const row = diff(a, b, 76, 92, 44, 156);
    const corner = diff(a, b, 12, 28, 44, 156);
    expect(row).toBeGreaterThan(corner * 2.5);
  }, 120_000);
});

describe("the film", () => {
  it.skipIf(!has)("rests on its hero frame, then hops to the next",
    async () => {
      const size = { w: 144, h: 72 };
      const f = (t: number) => renderFrame("film", spec("film").hexes,
        size, t) as Promise<Frame>;
      const [a, rest, glide] = [await f(.1), await f(.8), await f(1.7)];
      const dwell = diff(a, rest, 0, size.h);
      const hop = diff(a, glide, 0, size.h);
      expect(hop).toBeGreaterThan(dwell * 2);
    }, 120_000);
});
