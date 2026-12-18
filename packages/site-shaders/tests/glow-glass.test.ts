// The rebuilt glow (nested glass arches) and glass (a bevelled star
// slab), w-effects-fix-3: both sit on a true black ground in client
// zero's ink and gold, carry a bright lit part, and move.
import { describe, expect, it } from "vitest";
import { MARKETING_DEMOS } from "../src/demo";
import { chromiumPath, renderFrame, type Frame } from "../src/render";
import * as sphere from "../src/fx-sphere";
import { GLASS } from "../src/fx-glass";
import { GLOW } from "../src/fx-glow";

const has = chromiumPath() !== null;
const W = 160, H = 100;
const NAMES = ["glow", "glass"] as const;
const spec = (n: string) => MARKETING_DEMOS.find((d) => d.name === n)!;
const luma = (f: Frame, x: number, y: number) => {
  const i = (y * f.width + x) * 4;
  return 0.299 * f.rgba[i]! + 0.587 * f.rgba[i + 1]! + 0.114
    * f.rgba[i + 2]!;
};
const draw = (n: string, t: number) => renderFrame(
  n as "glow", spec(n).hexes, { w: W, h: H }, t);

describe("glow and glass are set in client zero's palette", () => {
  it("lists ink and gold in both demos", () => {
    for (const n of NAMES) {
      const hexes = spec(n).hexes.map((h) => h.toLowerCase());
      expect(hexes, n).toContain("#10151c");
      expect(hexes, n).toContain("#f7c948");
    }
  });
  it("keeps one glass shader: the old sphere is gone", () => {
    expect(Object.keys(sphere)).not.toContain("GLASS");
    expect(GLASS).toContain("star(");
    expect(GLOW).toContain("arch(");
  });
});

describe.skipIf(!has)("glow and glass draw", () => {
  for (const n of NAMES) {
    it(`${n}: true black corners, a bright lit part`, async () => {
      const f = (await draw(n, 2))!;
      const corners = [[2, 2], [W - 3, 2], [2, H - 3], [W - 3, H - 3]]
        .map(([x, y]) => luma(f, x!, y!));
      expect(Math.max(...corners), n).toBeLessThan(40);
      let peak = 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        peak = Math.max(peak, luma(f, x, y));
      }
      expect(peak, n).toBeGreaterThan(190);
    }, 120_000);
    it(`${n}: the lit part moves between two moments`, async () => {
      const a = (await draw(n, 1))!, b = (await draw(n, 5))!;
      let d = 0;
      for (let i = 0; i < a.rgba.length; i++) d += Math.abs(
        a.rgba[i]! - b.rgba[i]!);
      expect(d / a.rgba.length, n).toBeGreaterThan(1.5);
    }, 120_000);
  }
});
