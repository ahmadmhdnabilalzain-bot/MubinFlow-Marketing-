import { describe, expect, it } from "vitest";
import { MARKETING_DEMOS, buildPreset, marketingExportEffect,
  type PresetName } from "@payroll/marketing-site-shaders";
import { MARKETING_EDITOR_PRESETS, marketingEditorDefaults,
  marketingEditorNormalise, marketingEditorSchema } from "../src/schema";
import { marketingEditorExport, marketingEditorHexes }
  from "../src/export";
import { MARKETING_EDITOR_WORDS } from "../src/i18n";

const reads = (n: PresetName, u: string) =>
  buildPreset(n, ["#000000", "#ffffff"]).fragment.split(u).length > 2;
const key = (k: string) => /^colour\d+$/.test(k) ? "colour"
  : k === "title" ? "titleText" : k;

describe("schema derivation, every preset", () => {
  it("covers the offered effects, all card effects", () => {
    expect(MARKETING_EDITOR_PRESETS).toHaveLength(9);
  });
  for (const n of MARKETING_EDITOR_PRESETS) {
    it(`${n}: colours, ranges and defaults agree with the shader`, () => {
      const s = marketingEditorSchema(n);
      const keys = s.controls.map((c) => c.key);
      expect(new Set(keys).size).toBe(keys.length);
      const cols = s.controls.filter((c) => c.kind === "colour");
      expect(cols.length).toBeGreaterThanOrEqual(2);
      expect(cols.length).toBeLessThanOrEqual(6);
      expect(keys.includes("scrollRate")).toBe(reads(n, "u_scroll"));
      expect(keys.includes("pointerX")).toBe(reads(n, "u_mouse"));
      expect(keys.includes("maxDpr")).toBe(true);
      for (const c of s.controls) if (c.kind === "range") {
        expect(c.min).toBeLessThan(c.max);
        expect(c.default).toBeGreaterThanOrEqual(c.min);
        expect(c.default).toBeLessThanOrEqual(c.max);
      }
      const d = marketingEditorDefaults(s);
      expect(marketingEditorNormalise(s, d)).toEqual(d);
    });
  }
  it("marks the preview-only controls as not exported", () => {
    const s = marketingEditorSchema("tilt");
    const pv = s.controls.filter((c) => !c.exported).map((c) => c.key);
    expect(pv.sort()).toEqual(["paused", "pointerX", "pointerY", "time"]);
  });
  it("gives a card effect its picture, and lists no background", () => {
    expect(marketingEditorSchema("gallery").atlas).toBe("atlas-cobalt.jpg");
    for (const n of ["grain", "mesh", "noise", "beams"])
      expect(() => marketingEditorSchema(n as never)).toThrow(/drawn in code/);
  });
});

describe("sections", () => {
  it("exist for every demo and add words, layout and mode", () => {
    const demos = MARKETING_DEMOS.filter((x) =>
      MARKETING_EDITOR_PRESETS.includes(x.name));
    expect(demos.length).toBeGreaterThan(0);
    for (const d of demos) {
      const s = marketingEditorSchema(d.name, true);
      expect(s.kind).toBe("section");
      const k = s.controls.map((c) => c.key);
      for (const w of ["title", "lead", "layout", "dark"])
        expect(k).toContain(w);
    }
  });
  it("do not exist for a drawn background", () => {
    expect(() => marketingEditorSchema("mesh", true))
      .toThrow(/drawn in code/);
  });
});

describe("settings at the edge", () => {
  const s = marketingEditorSchema("tilt");
  it("rejects an unknown key, a wrong type and a bad colour", () => {
    expect(() => marketingEditorNormalise(s, { nope: 1 }))
      .toThrow(/unknown setting/);
    expect(() => marketingEditorNormalise(s, { maxDpr: "2" }))
      .toThrow(/bad value/);
    expect(() => marketingEditorNormalise(s, { colour0: "red" }))
      .toThrow(/bad value/);
    expect(() => marketingEditorNormalise(s, [])).toThrow(/object/);
  });
  it("clamps a number into its range", () => {
    expect(marketingEditorNormalise(s, { maxDpr: 9 })["maxDpr"]).toBe(2);
  });
});

describe("export goes through marketingExportEffect", () => {
  it("is the same snippet for the same colours and options", () => {
    const s = marketingEditorSchema("tilt");
    const set = { colour1: "#112233", scrollRate: 1.25, maxDpr: 1,
      budget: false };
    const v = marketingEditorNormalise(s, set);
    const want = marketingExportEffect("tilt",
      marketingEditorHexes(s, v), { scrollRate: 1.25, maxDpr: 1,
        budget: false, atlas: s.atlas! });
    expect(marketingEditorExport(s, set).html).toBe(want.html);
    expect(want.html).toContain("1.25");
  });
  it("always carries a card effect's atlas file", () => {
    const s = marketingEditorSchema("gallery");
    expect(marketingEditorExport(s, {}).html).toContain("atlas-cobalt.jpg");
  });
  it("makes a section page with the edited words, escaped", () => {
    const s = marketingEditorSchema("tilt", true);
    const out = marketingEditorExport(s, { title: "A <b>&</b> B",
      layout: "full" });
    expect(out.kind).toBe("page");
    expect(out.html).toContain("A &lt;b&gt;&amp;&lt;/b&gt; B");
    expect(out.html).toContain('class="hero full"');
  });
});

describe("words", () => {
  it("English and Arabic have the same keys, none blank", () => {
    const en = Object.keys(MARKETING_EDITOR_WORDS.en).sort();
    expect(Object.keys(MARKETING_EDITOR_WORDS.ar).sort()).toEqual(en);
    for (const l of ["en", "ar"] as const)
      for (const v of Object.values(MARKETING_EDITOR_WORDS[l]))
        expect(v.trim().length).toBeGreaterThan(0);
  });
  it("name every control and option of every schema, in both", () => {
    for (const n of MARKETING_EDITOR_PRESETS) for (const sec of
      [false, MARKETING_DEMOS.some((d) => d.name === n)]) {
      for (const c of marketingEditorSchema(n, sec).controls) {
        for (const l of ["en", "ar"] as const) {
          expect(MARKETING_EDITOR_WORDS[l][key(c.key)], c.key).toBeTruthy();
          if (c.kind === "select") for (const o of c.options)
            expect(MARKETING_EDITOR_WORDS[l][o], o).toBeTruthy();
        }
      }
    }
  });
});
