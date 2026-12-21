import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MarketingIcon, MARKETING_STYLE_CATALOGUE, MARKETING_STYLE_SYSTEMS,
  MARKETING_WEB_BLOCKS, marketingPickStyles, marketingStyleFamilies,
  marketingContrast, marketingStyleById, marketingStyleFor,
  marketingStyleVars } from "../src";
import { MARKETING_SHADER_LOOKS } from "../../shader-library/src";
// @ts-expect-error a plain module of the repository tools
import { RECIPES } from "../../../tools/lib/texture/recipes.mjs";

const S = MARKETING_STYLE_SYSTEMS;
const lum = (h: string) => marketingContrast(h, "#000001");

describe("the style systems", () => {
  it("number at least eleven, with unique kebab ids", () => {
    expect(S.length).toBeGreaterThanOrEqual(11);
    expect(new Set(S.map((s) => s.id)).size).toBe(S.length);
    for (const s of S) expect(s.id).toMatch(/^[a-z]+(-[a-z]+)+$/);
  });
  it("read at 7:1 for text and 4.5:1 for the accent, both ways", () => {
    for (const { theme: t, id } of S) {
      expect(marketingContrast(t.ink, t.paper), id).toBeGreaterThanOrEqual(7);
      expect(marketingContrast(t.accent, t.paper), id)
        .toBeGreaterThanOrEqual(4.5);
      expect(marketingContrast(t.onAccent, t.accent), id)
        .toBeGreaterThanOrEqual(4.5);
    }
  });
  it("keep the bans: no pure black or white, the dark void in band", () => {
    for (const { theme: t, dark, id } of S) {
      for (const c of [t.ink, t.paper, t.accent, t.onAccent])
        expect(c.toLowerCase(), id).not.toMatch(/^#(000000|ffffff)$/);
      if (dark) {
        const n = parseInt(t.paper.slice(1), 16);
        const ch = [n >> 16, (n >> 8) & 255, n & 255];
        expect(ch.every((x) => x >= 7 && x <= 17), id).toBe(true);
        expect(lum(t.ink), id).toBeGreaterThan(lum(t.paper));
      }
    }
  });
  it("name a real font, never Arial, Roboto or Times, two families at most",
    () => {
      for (const { theme: t, id } of S) {
        for (const f of [t.fontLatin, t.fontArabic]) {
          expect(f, id).not.toMatch(/arial|roboto|times|helvetica|comic/i);
          expect(f.startsWith('"'), id).toBe(true);
        }
        expect(t.fontArabic, id).toMatch(/IBM Plex Sans Arabic|Noto Naskh/);
      }
    });
  it("keep hairline icons, a heavier display weight and calm motion", () => {
    for (const s of S) {
      expect(s.icon.stroke, s.id).toBeGreaterThanOrEqual(1);
      expect(s.icon.stroke, s.id).toBeLessThanOrEqual(1.25);
      expect(s.icon.opacity, s.id).toBeLessThanOrEqual(0.8);
      expect(s.type.displayWeight, s.id).toBeGreaterThan(s.type.bodyWeight);
      expect(s.theme.motion.easing, s.id).toMatch(/^cubic-bezier\(/);
      expect(s.theme.motion.easing, s.id).not.toMatch(/ease-in-out|linear/);
      expect(s.theme.motion.slowMs, s.id).toBeGreaterThan(
        s.theme.motion.fastMs);
      expect(s.theme.radius[0]).toBeLessThanOrEqual(s.theme.radius[2]);
    }
  });
  it("differ from each other in colour, type and spacing", () => {
    expect(new Set(S.map((s) => s.theme.accent)).size).toBe(S.length);
    expect(new Set(S.map((s) => s.theme.fontLatin)).size).toBeGreaterThan(6);
    expect(new Set(S.map((s) => s.rhythm.section)).size).toBeGreaterThan(4);
    expect(new Set(S.map((s) => s.theme.space)).size).toBeGreaterThan(3);
  });
  it("point at a texture and a backdrop look that exist", () => {
    const tex = new Set((RECIPES as { id: string }[]).map((r) => r.id));
    const looks = new Set(MARKETING_SHADER_LOOKS.map((l) => l.id));
    for (const s of S) {
      expect(tex.has(s.texture), s.id).toBe(true);
      expect(looks.has(s.backdrop.look), s.id).toBe(true);
      expect(s.backdrop.look.startsWith(s.backdrop.shader), s.id).toBe(true);
    }
  });
});

describe("choosing per brief", () => {
  it("takes industry first, then mood, then dark or light", () => {
    expect(marketingStyleFor({ industry: "jewellery", dark: true }).id)
      .toBe("midnight-atelier");
    expect(marketingStyleFor({ industry: "tech", mood: ["technical"],
      dark: true }).id).toBe("void-signal");
    expect(marketingStyleFor({ industry: "clinic", mood: ["clean"] }).id)
      .toBe("lagoon-clinic");
    expect(marketingStyleFor({ industry: "legal" }).id)
      .toBe("harbour-navy");
  });
  it("is steady: the same brief, the same style; none gives the first", () => {
    const b = { industry: "food", mood: ["fresh"] };
    expect(marketingStyleFor(b).id).toBe(marketingStyleFor(b).id);
    expect(marketingStyleFor({}).id).toBe(S[0]!.id);
  });
  it("never picks a dark style when light is asked for", () => {
    for (const s of S) expect(marketingStyleFor({ industry: s.fits[0]!,
      dark: false }).dark).toBe(false);
  });
  it("refuses an unknown id", () => {
    expect(() => marketingStyleById("nope")).toThrow(/no such style/);
  });
});

describe("the page tokens and the order's block", () => {
  it("carry the type, spacing and icon sets as variables", () => {
    const v = marketingStyleVars("souk-ledger");
    expect(v["--mf-space"]).toBe("6px");
    expect(v["--mf-section"]).toBe("48px");
    expect(v["--mf-icon-stroke"]).toBe("1.25");
    expect(v["--mf-ink"]).toBe("#1f1a14");
  });
  it("lets a style set the icon stroke and cap, with a default kept", () => {
    const h = renderToString(createElement(MarketingIcon, { name: "check" }));
    expect(h).toContain("stroke-width:var(--mf-icon-stroke, 1.75)");
    expect(h).toContain("stroke-linecap:var(--mf-icon-cap, round)");
  });
  it("lists a block whose choices are exactly the styles", () => {
    const b = MARKETING_WEB_BLOCKS.find((x) => x.id === "style-system")!;
    expect(b.props.properties!["style"]!.enum).toEqual(S.map((s) => s.id));
    expect(b.props.properties!["style"]!.default).toBe(S[0]!.id);
  });
});

describe("the style catalogue", () => {
  it("lists every style with the shape of the element catalogue", () => {
    expect(MARKETING_STYLE_CATALOGUE).toHaveLength(S.length);
    for (const e of MARKETING_STYLE_CATALOGUE) {
      expect(Object.keys(e).sort()).toEqual(["family", "id", "mood",
        "name", "summary", "tune", "unit"]);
      expect(e.mood.length).toBeGreaterThan(0);
    }
    expect(marketingStyleFamilies()).toContain("clinic");
    expect(marketingPickStyles({ family: "clinic" }).length)
      .toBeGreaterThan(0);
    expect(marketingPickStyles({ mood: "quiet" }).every(
      (e) => e.mood.includes("quiet"))).toBe(true);
  });
});
