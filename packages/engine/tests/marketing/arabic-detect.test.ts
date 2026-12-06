import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { marketingCarriesArabic } from "../../src/marketing/arabic-normalise";

const BLOCKS: [number, number][] = [[0x600, 0x6ff], [0x750, 0x77f],
  [0x870, 0x89f], [0x8a0, 0x8ff], [0xfb50, 0xfdff], [0xfe70, 0xfeff],
  [0x10ec0, 0x10eff], [0x1ee00, 0x1eeff]];
const inBlocks = (s: string) => [...s].some((c) => BLOCKS.some(
  ([a, b]) => c.codePointAt(0)! >= a && c.codePointAt(0)! <= b));

describe("the detector of Arabic", () => {
  it("sees the extended blocks", () => {
    for (const c of [0x870, 0x89f, 0x10ec0, 0x10eff, 0x1ee00, 0x1eeff]) {
      expect(marketingCarriesArabic(`ab ${String.fromCodePoint(c)}`))
        .toBe(true);
    }
  });
  it("sees a character that becomes Arabic after NFKC", () => {
    expect(marketingCarriesArabic("ﭐ")).toBe(true);
    expect(marketingCarriesArabic("\u{1EE01}\u{1EE02}\u{1EE03}")).toBe(true);
  });
  it("sees no Arabic in Latin text", () => {
    expect(marketingCarriesArabic("Demo Bakery 2026")).toBe(false);
    expect(marketingCarriesArabic(42)).toBe(false);
  });
  it("detects any character whose NFKC form is in the blocks", () => {
    fc.assert(fc.property(fc.integer({ min: 0, max: 0x10ffff }), (cp) => {
      if (cp >= 0xd800 && cp <= 0xdfff) return;
      const c = String.fromCodePoint(cp);
      const want = inBlocks(c) || inBlocks(c.normalize("NFKC"));
      expect(marketingCarriesArabic(`x${c}y`)).toBe(want);
    }), { numRuns: 20000 });
  });
});
