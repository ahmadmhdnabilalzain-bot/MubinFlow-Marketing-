// Rules of the library, each with a test that fails when it breaks.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { MARKETING_ART, MARKETING_BLOCKS, MARKETING_TEMPLATES,
  marketingContrast,
  marketingNormalise, marketingTemplateControls, marketingTemplateExport,
  marketingTemplateRender } from "../src/index";

const ids = MARKETING_TEMPLATES.map((t) => t.id);

describe("registry", () => {
  it("has 38 templates in 8 families, unique ids", () => {
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBeGreaterThanOrEqual(38);
    expect(new Set(MARKETING_TEMPLATES.map((t) => t.family)).size)
      .toBe(8);
  });
  it("every template names blocks that exist", () => {
    const have = new Set(MARKETING_BLOCKS.map((b) => b.id));
    for (const t of MARKETING_TEMPLATES) {
      for (const b of t.blocks) expect(have.has(b), `${t.id}:${b}`)
        .toBe(true);
    }
  });
});

describe("settings", () => {
  const c = marketingTemplateControls("clinic-calm");
  it("clamps ranges", () => {
    expect(marketingNormalise(c, { radius: 999 })["radius"]).toBe(32);
    expect(marketingNormalise(c, { density: 0 })["density"]).toBe(0.75);
  });
  it("throws on unknown keys, bad colours, bad choices", () => {
    expect(() => marketingNormalise(c, { nope: 1 })).toThrow(/unknown/);
    expect(() => marketingNormalise(c, { accent: "red" })).toThrow();
    expect(() => marketingNormalise(c, { lang: "fr" })).toThrow();
    expect(() => marketingNormalise(c, { dark: "yes" })).toThrow();
  });
  it("a template's own control is exposed and clamped", () => {
    const f = marketingTemplateControls("section-features");
    expect(marketingNormalise(f, { columns: 9 })["columns"]).toBe(4);
  });
});

describe.each(ids)("%s", (id) => {
  for (const lang of ["en", "ar"] as const) {
    it(`renders in ${lang}, direction right, no network, escaped`,
      () => {
      const r = marketingTemplateRender(id,
        { preview: true, settings: { lang } });
      expect(r.html).toContain(lang === "ar" ? 'dir="rtl"' : 'dir="ltr"');
      expect(r.html).not.toMatch(/https?:\/\/(?!www\.w3\.org)/);
      expect(r.html).not.toMatch(/<img|<link|src=/);
      expect(r.html).toContain("prefers-reduced-motion");
    });
  }
  it("dark mode keeps text readable", () => {
    const r = marketingTemplateRender(id,
      { preview: true, settings: { dark: true } });
    expect(r.body).toContain("mt-dark");
  });
});

describe("palette and words", () => {
  it("refuses text that cannot be read on the page", () => {
    expect(() => marketingTemplateRender("clinic-calm", { preview: true,
      settings: {
      ink: "#f0f0f0", paper: "#ffffff", surface: "#000000" } }))
      .toThrow(/page colours/);
    expect(() => marketingTemplateRender("clinic-calm", { preview: true,
      settings: {
      surface: "#1a1a1a" } })).toThrow(/card colours/);
  });
  it("defaults meet 4.5:1", () => {
    expect(marketingContrast("#0e1630", "#f7f5ef")).toBeGreaterThan(4.5);
  });
  it("replaced words are escaped; unknown fields throw", () => {
    const r = marketingTemplateRender("clinic-calm",
      { preview: true, copy: { brand: "<b>x</b>" } });
    expect(r.html).toContain("&lt;b&gt;x&lt;/b&gt;");
    expect(() => marketingTemplateRender("clinic-calm",
      { copy: { nope: "x" } as never })).toThrow(/unknown copy/);
  });
  it("unknown template throws", () => {
    expect(() => marketingTemplateRender("zzz")).toThrow(/unknown/);
  });
});

describe("look", () => {
  it("each sample wears its own colours and every default reads", () => {
    const acc = new Set(["clinic-calm", "freight-line", "store-front",
      "ai-assistant"].map((i) => marketingTemplateRender(i, { preview: true })
      .settings["accent"]));
    expect(acc.size).toBe(4);
    for (const t of ids) {
      expect(() => marketingTemplateRender(t, { preview: true, settings: {
        dark: true } })).not.toThrow();
    }
  });
});

describe("pictures", () => {
  const list = JSON.parse(fs.readFileSync(path.join(__dirname,
    "../../../org/template-art.json"), "utf8")).pictures as
    { id: string; sample: string }[];
  it("each picture is on disk, tagged with the sample its template shows",
    () => {
      expect(Object.keys(MARKETING_ART).sort())
        .toEqual(list.map((p) => p.id).sort());
      for (const p of list) {
        expect(fs.existsSync(path.join(__dirname, "../art",
          `${p.id}.jpg`)), p.id).toBe(true);
        expect(MARKETING_ART[p.id]).toBe(p.sample);
        const t = MARKETING_TEMPLATES.find((x) => x.id === p.id)!;
        expect(t.sample, p.id).toBe(p.sample);
      }
    });
  it("dashboards and screens wear none, pages do", () => {
    expect(marketingTemplateRender("clinic-calm", { preview: true }).html)
      .toContain("--art:url(data:image/jpeg");
    expect(marketingTemplateRender("dashboard-ops", { preview: true }).html)
      .not.toContain("--art:");
  });
});

describe("export", () => {
  it("holds page, settings, README and licence", () => {
    const f = marketingTemplateExport("saas-ops", { preview: true });
    expect(f.map((x) => x.path)).toEqual(["index.html",
      "settings.json", "README.md", "LICENCE.txt"]);
    expect(JSON.parse(f[1]!.text).accent).toBe("#a14a08");
  });
});

describe("source rules", () => {
  it("every source line is at most 80 characters", () => {
    for (const d of ["src", "tests", "live"]) {
      for (const f of fs.readdirSync(path.join(__dirname, "..", d))
        .filter((n) => n.endsWith(".ts"))) {
        const t = fs.readFileSync(path.join(__dirname, "..", d, f),
          "utf8");
        for (const l of t.split("\n")) {
          expect([...l].length, `${d}/${f}`).toBeLessThanOrEqual(80);
        }
      }
    }
  });
});
