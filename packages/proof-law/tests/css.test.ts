import { describe, expect, it } from "vitest";
import { siteCss } from "../src/css";
import { COLOUR } from "../src/tokens";

const css = siteCss("");
const rules = css.split("\n").join(" ");

describe("stylesheet", () => {
  it("uses logical properties: no left or right outside transforms", () => {
    const bad = rules.replace(/transform-origin:[a-z ]+/g, "")
      .replace(/translateX|scaleX/g, "")
      .match(/(^|[^a-z-])(left|right)(?![a-z-])|-(left|right)\b/g);
    expect(bad).toBeNull();
  });
  it("uses no physical margin, padding, float or inset properties", () => {
    expect(rules).not.toMatch(/(margin|padding)-(left|right)/);
    expect(rules).not.toMatch(/float:|[{;]((top|bottom)):/);
  });
  it("every colour is a token", () => {
    const allowed = new Set(Object.values(COLOUR).map((c) =>
      c.toLowerCase()));
    const used = css.match(/#[0-9a-fA-F]{6}\b/g) ?? [];
    for (const u of used) expect(allowed.has(u.toLowerCase())).toBe(true);
  });
  it("covers reduced motion and defers to CSS scroll timelines", () => {
    expect(css).toContain("prefers-reduced-motion:reduce");
    expect(css).toContain("animation-timeline:view()");
    expect(css).toContain("@supports");
  });
  it("loads fonts with swap and gives each a sized fallback", () => {
    expect(css).toContain("font-display:swap");
    expect(css).toContain("size-adjust");
    expect(css).toContain('html[lang=ar]');
  });
});
