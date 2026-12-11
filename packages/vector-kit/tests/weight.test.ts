import { describe, expect, it } from "vitest";
import { matchWeights, measureStem } from "../src/weight";
import { outlineText } from "../src/text";

describe("matchWeights", () => {
  it("brings Noto Kufi Arabic within 5 % of Noto Sans", async () => {
    const latin = await outlineText("noto-sans-bold", "Mubin", 100);
    const arabic = await outlineText("noto-kufi-arabic-bold", "مبين", 100);
    const m = matchWeights(latin, arabic);
    expect(m.latinStem).toBeGreaterThan(0.05);
    expect(m.arabicStem).toBeGreaterThan(0.05);
    expect(m.within).toBe(true);
    expect(Math.abs(m.ratio - 1)).toBeLessThanOrEqual(0.05);
    // Check it against fresh pixels, not the function's own number.
    const after = measureStem(arabic, m.offsetEm);
    expect(Math.abs(after / m.latinStem - 1)).toBeLessThanOrEqual(0.05);
    expect(m.offset).toBeCloseTo(m.offsetEm * arabic.size, 9);
  });

  it("asks for a lighter cut when the Arabic is the heavier", async () => {
    const light = await outlineText("noto-sans-bold", "Mubin", 100);
    const heavy = await outlineText("noto-kufi-arabic-bold", "مبين", 100);
    const m = matchWeights(heavy, light);
    const back = matchWeights(light, heavy);
    expect(Math.sign(m.offset)).toBe(-Math.sign(back.offset));
    expect(m.within).toBe(true);
  });

  it("reads a known bar as its width", () => {
    const bar = { d: "M0 0H400V40H0Z", size: 400, width: 400,
      ascent: 0, descent: 0, glyphs: 1, contextual: 0 } as never;
    expect(measureStem(bar)).toBeCloseTo(0.1, 1);
  });

  it("refuses outlines set at different ems", async () => {
    const latin = await outlineText("noto-sans-bold", "Mubin", 100);
    const arabic = await outlineText("noto-kufi-arabic-bold", "مبين", 60);
    expect(() => matchWeights(latin, arabic)).toThrow(/different ems/);
  });

  it("scales one outline to the other's em with the em option",
    async () => {
      const latin = await outlineText("noto-sans-bold", "Mubin", 100);
      const same = await outlineText("noto-kufi-arabic-bold", "مبين", 100);
      const small = await outlineText("noto-kufi-arabic-bold", "مبين", 50);
      const a = matchWeights(latin, same);
      const b = matchWeights(latin, small, 0.05, { em: "latin" });
      expect(b.em).toBe(100);
      expect(b.offsetEm).toBeCloseTo(a.offsetEm, 2);
      expect(b.within).toBe(true);
      const c = matchWeights(latin, small, 0.05, { em: 200 });
      expect(c.em).toBe(200);
      expect(c.offset).toBeCloseTo(c.offsetEm * 200, 9);
    });
});
