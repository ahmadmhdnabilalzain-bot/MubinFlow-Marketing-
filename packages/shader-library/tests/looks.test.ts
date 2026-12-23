// The looks (the shader editor's catalogue) without a browser: every
// catalogue row of the unit is answered by a look with the same ranges;
// settings are checked; every control reaches the GLSL's numbers; the
// exports carry the shader; a row leaves the gap list only with a
// winning verdict file.
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { catalogueRows } from "../live/gen-looks";
import { answersOf } from "../live/sources";
import { parseRange, slugOf } from "../live/classify";
import looksJson from "../src/looks/looks.json";
import { MARKETING_TECHNIQUES, marketingTechniqueById }
  from "../src/looks/techniques";
import { marketingLookDefaults, marketingLookNormalise,
  marketingLookSchema } from "../src/looks/schema";
import { marketingLookUniforms } from "../src/looks/uniforms";
import { marketingLookExport, marketingLookPrompt }
  from "../src/looks/export";
import { LOOK_SLOTS, marketingLookFragment } from "../src/looks/glsl";
import type { MarketingLookRow } from "../src/looks/types";
import { shaderBRows } from "../src/looks/shader-b";

const LOOKS = looksJson as MarketingLookRow[];
const ROOT = path.resolve(__dirname, "../../..");
const cat = catalogueRows() as unknown as { url: string;
  controls: { ranges: string[] } }[];
const schemaOf = (r: MarketingLookRow) => marketingLookSchema(r,
  marketingTechniqueById(r.tech));

describe("the looks answer the catalogue", () => {
  it("has one look for every catalogue shader row, none extra", () => {
    // Every other row must be a declared design of our own, and only that.
    const own = new Set(shaderBRows().map((r) => r.id));
    const theirs = LOOKS.filter((l) => !own.has(l.id));
    const urls = cat.map((r) => r.url).sort();
    const answered = theirs.flatMap(answersOf).sort();
    expect(answered).toEqual(urls);
    expect(theirs.length).toBe(urls.length);
    expect(LOOKS.filter((l) => own.has(l.id)).map((l) => l.id))
      .toEqual([...own]);
  });
  it("carries every range of its row, same bounds, step and default",
    () => {
    for (const c of cat) {
      const l = LOOKS.find((x) => answersOf(x).includes(c.url))!;
      const want = c.controls.ranges.map(parseRange).map((p) =>
        [p.min, p.max, p.step, p.def].join("/")).sort();
      const have = [...l.ranges.map((r) => [r.min, r.max, r.step, r.def]),
        ...[l.stops, l.grain, l.speed].filter((x) => x !== null)]
        .map((a) => a.join("/"));
      // Ours may carry one more: a speed slider the row lacks.
      const extra = [...have];
      for (const w of want) {
        const at = extra.indexOf(w);
        expect(at, `${slugOf(c.url)} ${w}`).toBeGreaterThanOrEqual(0);
        extra.splice(at, 1);
      }
      expect(extra.length, slugOf(c.url)).toBeLessThanOrEqual(1);
    }
  });
  it("gives each look its own id and its own name", () => {
    expect(new Set(LOOKS.map((l) => l.id)).size).toBe(LOOKS.length);
    expect(new Set(LOOKS.map((l) => l.name)).size).toBe(LOOKS.length);
  });
  it("uses every technique at least once", () => {
    const used = new Set(LOOKS.map((l) => l.tech));
    for (const t of MARKETING_TECHNIQUES)
      expect(used.has(t.id), t.id).toBe(true);
  });
});

describe("technique and look data are sound", () => {
  it("every slot has a label, every default sits in its range", () => {
    for (const l of LOOKS) {
      const t = marketingTechniqueById(l.tech);
      for (const r of l.ranges) {
        expect(t.labels[r.slot], `${l.id} slot ${r.slot}`).toBeTruthy();
        expect(r.slot).toBeLessThan(12);
        expect(r.min).toBeLessThan(r.max);
        expect(r.def).toBeGreaterThanOrEqual(r.min);
        expect(r.def).toBeLessThanOrEqual(r.max);
      }
      for (const c of l.colours) expect(c).toMatch(/^#[0-9a-f]{6}$/i);
      expect(l.colours.length).toBe(t.colourLabels.length);
      expect(new Set(l.ranges.map((r) => r.slot)).size)
        .toBe(l.ranges.length);
    }
  });
  it("every technique is WebGL2 with a shade() entry point", () => {
    for (const t of MARKETING_TECHNIQUES) {
      expect(t.body).toContain("vec3 shade(vec2 p)");
      expect(marketingLookFragment(t.body)).toMatch(/^#version 300 es/);
      expect(t.fallback.length).toBeLessThanOrEqual(LOOK_SLOTS);
    }
  });
  it("keeps every file's words British and free of other markets", () => {
    const text = JSON.stringify(MARKETING_TECHNIQUES.map((t) =>
      [t.name, t.about, t.labels, t.colourLabels]));
    expect(text).not.toMatch(/colorful|gray|\bcolor\b/i);
  });
});

describe("settings", () => {
  const l = LOOKS.find((x) => x.choices.length > 0)!;
  const s = schemaOf(l);
  it("clamps ranges and refuses unknown keys and wrong types", () => {
    const r = s.controls.find((c) => c.kind === "range")!;
    expect(marketingLookNormalise(s, { [r.key]: 1e9 })[r.key])
      .toBe((r as { max: number }).max);
    expect(() => marketingLookNormalise(s, { nope: 1 })).toThrow(/unknown/);
    expect(() => marketingLookNormalise(s, { colour0: "red" }))
      .toThrow(/bad value/);
    expect(() => marketingLookNormalise(s, { [r.key]: "x" }))
      .toThrow(/bad value/);
    expect(() => marketingLookNormalise(s, null)).toThrow();
  });
  it("refuses a choice that is not listed", () => {
    const ch = s.controls.find((c) => c.kind === "choice")!;
    expect(() => marketingLookNormalise(s, { [ch.key]: "maybe" }))
      .toThrow(/bad value/);
  });
});

describe("every control reaches the shader's numbers", () => {
  it("moving any range or colour changes a uniform", () => {
    for (const l of LOOKS) {
      const t = marketingTechniqueById(l.tech);
      const s = schemaOf(l);
      const base = marketingLookDefaults(s);
      const k0 = marketingLookUniforms(l, t, s, base);
      const flat = (k: typeof k0) => JSON.stringify([...k.s, k.n, k.g,
        k.e, ...k.c, ...k.b, k.speed]);
      for (const c of s.controls) {
        const v = { ...base };
        if (c.kind === "range") v[c.key] = c.default === c.max ? c.min
          : c.max;
        else if (c.kind === "colour") v[c.key] = "#123456";
        else v[c.key] = c.options.find((o) => o !== c.default)!;
        const k1 = marketingLookUniforms(l, t, s,
          marketingLookNormalise(s, v));
        expect(flat(k1), `${l.id} ${c.key}`).not.toBe(flat(k0));
      }
    }
  });
});

describe("exports", () => {
  const l = LOOKS.find((x) => x.tech === "fluid")!;
  const v = marketingLookDefaults(schemaOf(l));
  for (const f of ["html", "react", "svelte"] as const) {
    it(`${f}: self-contained, carries the shader and the numbers`, () => {
      const e = marketingLookExport(l, v, f);
      expect(e.code).toContain("#version 300 es");
      expect(e.code).toContain("prefers-reduced-motion");
      expect(e.code).toContain("visibilitychange");
      expect(e.code).not.toMatch(/\bimport .* from "(?!react|svelte)/);
      expect(e.file).toMatch(/\.(html|tsx|svelte)$/);
      const k = marketingLookUniforms(l, marketingTechniqueById(l.tech),
        schemaOf(l), v);
      expect(e.code).toContain(`g: ${k.g}`);
    });
  }
  it("a changed setting changes the export", () => {
    const s = schemaOf(l);
    const r = s.controls.find((c) => c.kind === "range"
      && c.role === "param")!;
    const a = marketingLookExport(l, v, "html").code;
    const b = marketingLookExport(l, { ...v, [r.key]: (r as { max:
      number }).max }, "html").code;
    expect(a).not.toBe(b);
  });
  it("the prompt names the technique and every setting", () => {
    const p = marketingLookPrompt(l, v);
    for (const c of schemaOf(l).controls.filter((x) => x.kind !== "colour"))
      expect(p).toContain(c.label);
  });
});

describe("a row leaves the gap list only with a winning verdict", () => {
  const parts = ["d", "d2", "d3"].flatMap((p) => JSON.parse(readFileSync(
    path.join(ROOT, `org/horizonx-catalogue/${p}.json`), "utf8")) as
    { url: string; family: string; ours?: string[]; gap?: { unit: string };
      verdict?: string }[]);
  const mine = parts.filter((r) => r.family === "shader");
  it("every shader row is a gap or has ours + a winning verdict", () => {
    for (const r of mine) {
      if (r.gap) { expect(r.gap.unit, r.url).toBeTruthy(); continue; }
      expect(r.ours, r.url).toContain(
        "packages/shader-library/src/looks/looks.json");
      expect(r.verdict, `${r.url} needs a verdict file`).toBeTruthy();
      const f = path.join(ROOT, r.verdict!);
      expect(existsSync(f), `${r.verdict} missing`).toBe(true);
      const v = JSON.parse(readFileSync(f, "utf8")) as { outcome: string;
        url: string; covers?: string[]; judge: string };
      expect(v.outcome).toBe("win");
      expect([v.url, ...(v.covers ?? [])]).toContain(r.url);
      expect(v.judge).toMatch(/claude/);
    }
  });
});
