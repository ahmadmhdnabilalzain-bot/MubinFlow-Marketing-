import { describe, expect, it } from "vitest";
import { designMd } from "@payroll/marketing-brand-kit";
import { sidra } from "../../brand-kit/tests/brands";
import { MARKETING_DEFAULT_THEME, marketingContrast, marketingDir,
  marketingLuminance, marketingThemeFromDesignMd, marketingThemeVars }
  from "../src";

describe("theme", () => {
  it("defaults to the MubinFlow palette", () => {
    const v = marketingThemeVars(MARKETING_DEFAULT_THEME);
    expect(v["--mf-ink"]).toBe("oklch(0.194 0.016 256.8)");
    expect(v["--mf-paper"]).toBe("oklch(0.972 0.003 247.9)");
    expect(v["--mf-accent"]).toBe("oklch(0.854 0.15 88.7)");
    expect(v["--mf-r2"]).toBe("8px");
  });

  it("reads a brand's DESIGN.md written by brand-kit", () => {
    const t = marketingThemeFromDesignMd(designMd(sidra));
    expect(t.name).toBe("Sidra Tea House");
    expect(t.ink).toBe("#1E2420");
    expect(t.paper).toBe("#F7F1E3");
    // gold on cream is a graphic pair only, so text-safe green leads
    expect(t.accent).toBe("#1F4D3A");
    expect(t.onAccent).toBe("#F7F1E3");
    expect(t.fontLatin).toContain("inter-bold");
    expect(t.fontArabic).toContain("noto-sans-arabic-bold");
    expect(t.radius).toEqual([4, 8, 16]);
    expect(t.space).toBe(8);
  });

  it("follows the extras in the note", () => {
    const md = designMd(sidra, { space: 4, radius: [2, 6, 12],
      motion: { fastMs: 100, slowMs: 300, easing: "ease" } });
    const t = marketingThemeFromDesignMd(md);
    expect([t.space, t.radius, t.motion.fastMs, t.motion.easing])
      .toEqual([4, [2, 6, 12], 100, "ease"]);
  });

  it("puts readable text on the accent", () => {
    const t = marketingThemeFromDesignMd(designMd(sidra));
    expect(marketingContrast(t.onAccent, t.accent)).toBeGreaterThanOrEqual(
      4.5);
  });

  it("keeps a bright accent when ink can sit on it", () => {
    const md = designMd(sidra).replace("`#B07A1E`", "`#F2C14E`");
    const t = marketingThemeFromDesignMd(md);
    expect([t.accent, t.onAccent]).toEqual(["#F2C14E", "#1E2420"]);
  });

  it("refuses a note with no ink and paper", () => {
    expect(() => marketingThemeFromDesignMd("# X: design system\n"))
      .toThrow(/ink and paper/);
  });

  it("refuses a colour the note does not list", () => {
    expect(() => marketingThemeFromDesignMd(
      "Ink is `nope`; paper is `#FFFFFF`")).toThrow(/nope/);
  });

  it("measures contrast the WCAG way", () => {
    expect(marketingLuminance("#000000")).toBe(0);
    expect(marketingContrast("#000000", "#ffffff")).toBeCloseTo(21, 0);
    expect(() => marketingLuminance("red")).toThrow();
  });

  it("sets direction from language", () => {
    expect([marketingDir("ar"), marketingDir("en")])
      .toEqual(["rtl", "ltr"]);
  });
});
