import { describe, expect, it } from "vitest";
import { outlineText } from "../src/text";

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
});
