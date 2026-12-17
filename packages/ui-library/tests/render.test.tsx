// Every component, rendered on the server in English and Arabic, light
// and dark: structure, language, direction and the parts its docs list.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import * as lib from "../src";
import { MARKETING_SPECS, MarketingProvider, SAMPLE_AR, SAMPLE_EN,
  parseParts, parseProps } from "../src";

const VARIANTS = [
  { lang: "en", mode: "light" }, { lang: "en", mode: "dark" },
  { lang: "ar", mode: "light" }, { lang: "ar", mode: "dark" },
] as const;
const ARABIC = /[\u0600-\u06FF]/;
const FAMILIES = new Set(MARKETING_SPECS.map((s) => s.family));

function html(id: string, lang: "en" | "ar", mode: "light" | "dark") {
  const spec = MARKETING_SPECS.find((s) => s.id === id)!;
  const sample = lang === "ar" ? SAMPLE_AR : SAMPLE_EN;
  return renderToStaticMarkup(
    <MarketingProvider lang={lang} mode={mode} withStyles={false}>
      {spec.sample(sample, lang)}
    </MarketingProvider>);
}

describe("the library as a whole", () => {
  it("has at least 40 components in at least 12 families", () => {
    expect(MARKETING_SPECS.length).toBeGreaterThanOrEqual(40);
    expect(FAMILIES.size).toBeGreaterThanOrEqual(12);
  });
  it("has unique ids and Marketing-prefixed exports", () => {
    const ids = MARKETING_SPECS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const s of MARKETING_SPECS) {
      expect(s.name.startsWith("Marketing")).toBe(true);
      expect(typeof (lib as Record<string, unknown>)[s.name]).toBe(
        "function");
    }
  });
  it("exports nothing without the marketing prefix", () => {
    const bad = Object.keys(lib).filter((k) =>
      !/^(marketing|Marketing|MARKETING|SAMPLE_|parse)/.test(k));
    expect(bad).toEqual([]);
  });
  it("has the same keys in the English and Arabic samples", () => {
    const keys = (o: object): string[] => Object.entries(o).flatMap(
      ([k, v]) => v && typeof v === "object" && !Array.isArray(v)
        ? keys(v).map((x) => `${k}.${x}`) : [k]);
    expect(keys(SAMPLE_AR)).toEqual(keys(SAMPLE_EN));
  });
});

describe.each(MARKETING_SPECS.map((s) => [s.id, s] as const))(
  "%s", (id, spec) => {
    it("documents props, parts, keyboard, screen reader and motion", () => {
      expect(parseProps(spec).length).toBeGreaterThan(0);
      expect(parseParts(spec).length).toBeGreaterThan(0);
      expect(spec.keyboard.length).toBeGreaterThan(0);
      expect(spec.screenReader.length).toBeGreaterThan(0);
      expect(spec.motion.length).toBeGreaterThan(10);
      expect(spec.summary.length).toBeGreaterThan(10);
    });

    it.each(VARIANTS)("renders $lang $mode", ({ lang, mode }) => {
      const out = html(id, lang, mode);
      expect(out).toContain(`lang="${lang}"`);
      expect(out).toContain(`dir="${lang === "ar" ? "rtl" : "ltr"}"`);
      expect(out).toContain(`data-mf-mode="${mode}"`);
      expect(out).not.toMatch(/undefined|\[object|NaN/);
      expect(out.replace(/<[^>]+>/g, "").trim().length).toBeGreaterThan(8);
    });

    it("lists only parts that are really in the markup", () => {
      for (const lang of ["en", "ar"] as const) {
        const out = html(id, lang, "light");
        for (const p of parseParts(spec))
          expect(out, `${id} ${lang}: part "${p.part}"`).toContain(p.match);
      }
    });

    it("speaks Arabic in Arabic and English in English", () => {
      const strip = (s: string) => s.replace(/<[^>]+>/g, " ");
      expect(ARABIC.test(strip(html(id, "ar", "light")))).toBe(true);
      const en = strip(html(id, "en", "light"));
      const hasAr = ARABIC.test(en);
      expect(hasAr).toBe(id === "language-switch");
    });
  });
