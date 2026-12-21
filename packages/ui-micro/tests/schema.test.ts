import { describe, expect, it } from "vitest";
import arStore from "../../../org/client-arabic/ar.json";
import { clientGroupShown, filedArabic }
  from "../../../org/client-arabic/lines";
import { MICRO_SPECS, pageWindow, resolveTune, tuneDefaults, tuneIssues,
  type TuneSchema } from "../src";

const IDS = ["switch", "checkbox", "range", "stepper", "tooltip", "input",
  "selector", "pagination", "breadcrumb", "accordion", "modal"];

const camelOf = (e: string): string => e.toLowerCase()
  .replace(/[^a-z0-9]+(.)?/g, (_, c: string) => (c ? c.toUpperCase() : ""));

describe("filed words", () => {
  it("every control word is filed in Arabic letters", () => {
    for (const g of ["micro", "micro-words"]) {
      const group = (arStore as Record<string, Record<string, unknown>>)[g]!;
      const lines = Object.keys(group);
      expect(lines.length).toBeGreaterThan(10);
      for (const k of lines) {
        expect(/[\u0600-\u06FF]/.test(filedArabic(`${g}.${k}`))).toBe(true);
      }
    }
  });
});

describe("registry", () => {
  it("holds exactly the eleven controls", () => {
    expect(MICRO_SPECS.map((s) => s.id)).toEqual(IDS);
  });
  it.each(IDS)("%s has a sound bilingual tuning schema", (id) => {
    const s = MICRO_SPECS.find((x) => x.id === id)!;
    expect(s.schema.length).toBeGreaterThanOrEqual(2);
    expect(tuneIssues(s.schema)).toEqual([]);
    expect(s.title.en).toBeTruthy();
    // the Arabic is the gated Arabic, or the English until it passes
    expect(s.title.ar).toBe(clientGroupShown("micro.x")
      ? filedArabic(`micro.${camelOf(s.title.en)}`) : s.title.en);
  });
});

describe("resolveTune", () => {
  const schema = [
    { key: "n", kind: "number", min: 0, max: 100, step: 10, def: 50,
      label: { en: "N", ar: "ن" } },
    { key: "b", kind: "boolean", def: true, label: { en: "B", ar: "ب" } },
    { key: "e", kind: "enum", options: ["a", "b"], def: "a",
      label: { en: "E", ar: "هـ" } },
  ] as const satisfies TuneSchema;

  it("gives defaults for nothing", () => {
    expect(resolveTune(schema)).toEqual({ n: 50, b: true, e: "a" });
    expect(tuneDefaults(schema)).toEqual(resolveTune(schema));
  });
  it("clamps and snaps numbers", () => {
    expect(resolveTune(schema, { n: 999 })["n"]).toBe(100);
    expect(resolveTune(schema, { n: -4 })["n"]).toBe(0);
    expect(resolveTune(schema, { n: 34 })["n"]).toBe(30);
    expect(resolveTune(schema, { n: Number.NaN })["n"]).toBe(50);
  });
  it("rejects wrong types and unknown options and keys", () => {
    const r = resolveTune(schema, { b: "yes" as never, e: "z",
      extra: 1 } as never);
    expect(r).toEqual({ n: 50, b: true, e: "a" });
  });
  it("flags a broken schema", () => {
    const broken = [{ key: "x", kind: "number", min: 5, max: 5, step: 1,
      def: 5, label: { en: "", ar: "x" } }] as const satisfies TuneSchema;
    expect(tuneIssues(broken).length).toBeGreaterThanOrEqual(2);
  });
});

describe("pageWindow", () => {
  it("shows a window with edges and gaps", () => {
    expect(pageWindow(6, 12, 1, true)).toEqual([1, null, 5, 6, 7, null, 12]);
  });
  it("fills a one-page gap instead of a dots mark", () => {
    expect(pageWindow(4, 12, 1, true)).toEqual([1, 2, 3, 4, 5, null, 12]);
  });
  it("works at the ends and with no edges", () => {
    expect(pageWindow(1, 3, 1, true)).toEqual([1, 2, 3]);
    expect(pageWindow(5, 12, 0, false)).toEqual([5]);
  });
});
