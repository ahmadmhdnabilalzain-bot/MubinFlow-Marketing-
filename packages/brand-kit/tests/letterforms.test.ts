// The drawn alphabet: every stroke is wound the same way (so crossing
// strokes fill as one piece), unknown letters are refused by name, and
// a drawn option goes through the whole kit and passes every check.
import { describe, expect, it } from "vitest";
import { flatten, parsePath } from "../src/geometry";
import { buildKit } from "../src/kit";
import { coverage } from "../src/raster";
import { sidra } from "./brands";

const area = (pts: [number, number][]): number => {
  let s = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i]!, b = pts[(i + 1) % pts.length]!;
    s += a[0] * b[1] - b[0] * a[1];
  }
  return s / 2;
};
const signs = (d: string) => flatten(parsePath(d), 24)
  .map((p) => Math.sign(area(p.pts)));


describe("the Arabic check on words with letters that do not join on", () => {
  // ر ز و د ذ ا shape to glyphs that name no character; these words
  // were refused as "first letter not at the right-hand end".
  for (const word of ["زعفران", "بستان", "وردة", "دار", "ذهب"]) {
    it(`accepts ${word}`, async () => {
      const { arabicCheck } = await import("../src/checks");
      const { layout } = await import("../src/lockups");
      const { lockupSvg } = await import("../src/svg");
      const id = { ...sidra, wordmark: { ...sidra.wordmark, arabic: {
        text: word, font: "noto-sans-arabic-bold", colour: "green" } } };
      const lk = layout(id, "arabic");
      const c = arabicCheck(id, lk, lockupSvg(id, lk, "colour"));
      expect(c.detail.join(), word).not.toMatch(/first letter/);
      expect(c.ok, c.detail.join()).toBe(true);
    });
  }
  it("still refuses a mirrored line", async () => {
    const { arabicCheck } = await import("../src/checks");
    const { layout } = await import("../src/lockups");
    const lk = layout(sidra, "arabic");
    const c = arabicCheck(sidra, lk, '<svg transform="scale(-1,1)"></svg>');
    expect(c.ok).toBe(false);
  });
});
