import { describe, expect, it } from "vitest";
import { outlineLetter, outlineText, type LetterForm } from "../src/text";

describe("text to outlines", () => {
  it("shapes an Arabic word into joined forms", async () => {
    const o = await outlineText("noto-kufi-arabic-bold", "مبين", 100);
    expect(o.contextual).toBeGreaterThan(0);
    expect(o.width).toBeGreaterThan(50);
    expect(o.d.startsWith("M")).toBe(true);
  });

  it("refuses a single Arabic letter", async () => {
    await expect(outlineText("noto-kufi-arabic-bold", "م", 100))
      .rejects.toThrow(/joined run/);
  });

  it("outlines Latin with kerning from the font", async () => {
    const o = await outlineText("noto-sans-bold", "AV", 100);
    const a = await outlineText("noto-sans-bold", "A", 100);
    const v = await outlineText("noto-sans-bold", "V", 100);
    expect(o.width).toBeLessThan(a.width + v.width);
  });

  it("outlines one letter in each of its four forms", async () => {
    const forms: LetterForm[] = ["isolated", "initial", "medial", "final"];
    const outs = await Promise.all(forms.map((f) =>
      outlineLetter("noto-kufi-arabic-bold", "م", f, 100)));
    expect(new Set(outs.map((o) => o.d)).size).toBe(4);
    for (const o of outs) {
      expect(o.d.startsWith("M")).toBe(true);
      expect(o.width).toBeGreaterThan(10);
    }
    // Joined forms are not the isolated glyph.
    expect(outs[1]!.contextual).toBeGreaterThan(0);
    expect(outs[2]!.contextual).toBeGreaterThan(0);
    expect(outs[3]!.contextual).toBeGreaterThan(0);
    expect(outs[0]!.contextual).toBe(0);
  });

  it("refuses more than one letter for outlineLetter", async () => {
    await expect(outlineLetter("noto-kufi-arabic-bold", "مب", "initial",
      100)).rejects.toThrow(/exactly one/);
    await expect(outlineLetter("noto-kufi-arabic-bold", "A", "initial",
      100)).rejects.toThrow(/exactly one/);
  });
});
