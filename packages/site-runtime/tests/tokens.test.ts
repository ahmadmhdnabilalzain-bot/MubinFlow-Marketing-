import { describe, expect, it } from "vitest";
import {
  TokenRefused, checkTokens, makeTokens, tokensCss,
} from "../src/tokens";
import { contrast } from "../src/colour-ramp";

const SETS = [
  { primary: "#1F4FB5", secondary: "#0E6B5C", accent: "#F2B134" },
  { primary: "#FFD400" },
  { primary: "#111111", accent: "#FF3B30" },
  { primary: "#7A1FA2", secondary: "#9BE15D" },
  { primary: "#FFFFFF", secondary: "#000000" },
];

describe("makeTokens", () => {
  it.each(SETS)("passes AA in light and dark for %o", (input) => {
    const t = makeTokens(input);
    expect(t.checks.length).toBeGreaterThan(14);
    for (const c of t.checks) {
      expect(c.ratio, c.name).toBeGreaterThanOrEqual(c.min);
    }
  });

  it("re-checks independently of how the set was built", () => {
    const t = makeTokens(SETS[0]!);
    const tampered = { ...t, light: { ...t.light, muted: "#CCCCCC" } };
    expect(checkTokens(tampered).some((c) => !c.pass)).toBe(true);
  });

  it("reports a colour it had to move", () => {
    const t = makeTokens({ primary: "#FFD400" });
    expect(t.notes.length).toBeGreaterThan(0);
    expect(t.notes[0]).toMatch(/moved to/);
  });

  it("keeps a good brand colour as given", () => {
    const t = makeTokens({ primary: "#1F4FB5" });
    expect(t.light.primary).toBe("#1F4FB5");
  });

  it("gives every role an on-colour that reads", () => {
    const t = makeTokens(SETS[0]!);
    for (const r of ["primary", "secondary", "accent"]) {
      expect(contrast(t.light[`on-${r}`]!, t.light[r]!)).toBeGreaterThan(4.5);
      expect(contrast(t.dark[`on-${r}`]!, t.dark[r]!)).toBeGreaterThan(4.5);
    }
  });

  it("refuses bad input and says why", () => {
    expect(() => makeTokens({ primary: "blue" })).toThrow(TokenRefused);
    expect(() => makeTokens({ primary: "#112233", secondary: "#112233" }))
      .toThrow(/same/);
    expect(() => makeTokens({ primary: "#112233", secondary: "#445566",
      accent: "#778899" })).not.toThrow();
  });

  it("writes light, dark by media query and explicit themes", () => {
    const css = tokensCss(makeTokens(SETS[0]!));
    expect(css).toContain(":root {");
    expect(css).toContain("prefers-color-scheme: dark");
    expect(css).toContain(':root[data-theme="dark"]');
    expect(css).toContain("--c-primary-text");
    expect(css).toContain("--space-4: 1rem");
  });
});
