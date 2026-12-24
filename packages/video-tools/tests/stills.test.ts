import { describe, expect, it } from "vitest";
import { candidates, STILL_THUMB } from "../src/stills";

const { w, h } = STILL_THUMB;

/** A light app screen: a dark bar, and a few dark rows of "text". */
function screen(rows: readonly number[], width = 60): Uint8Array {
  const a = new Uint8Array(w * h).fill(240);
  a.fill(40, 0, w * 10);
  for (const r of rows) {
    for (let y = r; y < r + 3; y += 1) a.fill(30, y * w + 8, y * w + width);
  }
  return a;
}
const held = (f: Uint8Array) => [f, f, f, f];

describe("stills from a recording", () => {
  it("tells apart app screens that differ only in their text", () => {
    const film = [...held(screen([20, 30])), ...held(screen([50, 60, 70])),
      ...held(screen([20], 200)), ...held(screen([90, 100]))];
    expect(candidates(film).map((c) => c.seconds)).toEqual([0, 2, 4, 6]);
  });

  it("offers a screen once, however often it returns", () => {
    const a = screen([20]);
    const b = screen([60, 80]);
    expect(candidates([...held(a), ...held(b), ...held(a)])).toHaveLength(2);
  });

  it("skips blank and moving moments", () => {
    const blank = new Uint8Array(w * h).fill(240);
    const moving = [20, 40, 60, 80, 100].map((r) => screen([r, r + 8], 200));
    expect(candidates([...held(blank), ...moving.slice(0, 4)]).length)
      .toBeLessThanOrEqual(1);
    expect(candidates(held(blank))).toEqual([]);
  });
});
