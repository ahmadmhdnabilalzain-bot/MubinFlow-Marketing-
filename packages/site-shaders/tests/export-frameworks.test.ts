// The framework exports (LEDGER 4ng gap "export"): every preset leaves
// as HTML, a React (TSX) component and a Svelte component. HTML is
// unchanged byte for byte; each component compiles, takes the preset
// settings as props, cleans up and respects reduced motion.
import { createHash } from "node:crypto";
import { transform } from "esbuild";
import { compile } from "svelte/compiler";
import { describe, expect, it } from "vitest";
import { MARKETING_EFFECT_NAMES } from "../src/effects";
import { marketingExportEffect, type MarketingExportFormat }
  from "../src/export";
import { PRESET_NAMES, type PresetName } from "../src/presets";

const BRAND = ["#101820", "#ff2d2d", "#2dff5a", "#2d6bff", "#ffee2d"];
const ALL = [...PRESET_NAMES, ...MARKETING_EFFECT_NAMES] as PresetName[];
/** sha256 (16 hex) of the HTML before this unit, with and without a
 * poster and atlas, joined by a NUL (see the report for how). The pins
 * of 17 presets moved in follow-ups 3B: every smoothstep with reversed
 * edges was rewritten as 1.-smoothstep(e1,e0,x), same picture (mean
 * pixel difference under 0.0001 of 255), new text. All moved again with the
 * line by line audit: the snippet stays still once it has gone back to
 * its still, and lets its WebGL context go; and again when each export
 * got its own id, so two on one page stay two; and again when a lost
 * context began to bring the still back; and again when each live
 * export got its pause button; and the card effects again when a card
 * with no picture became flat colour instead of a drawn scene; and again
 * when the loop began to draw at most 60 a second on a faster screen. */
const HTML_BEFORE: Record<string, string> = {
  grain: "94907ee79644727b", mesh: "370051aba4cf4dbe",
  noise: "3025d15bd934dfdf", orb: "967975e586743041",
  blob: "e862bfbbe3d0b540", glass: "908d5d1dc24c72c4",
  gallery: "4f76908533452790", tunnel: "281d3700e90404d0",
  chroma: "c7344ff211773a67", film: "0e30be176c9373f3",
  tilt: "bc239cccb3ebc7ba", beams: "453e9efa0fee9eac",
  marquee: "252056a53cb4e46f", wobble: "207f045f64af4804",
  carousel: "d3689d62ee32fbf0",
  // Added with the effects lift: new presets, and film rebuilt. Glass
  // and glow rebuilt again in w-effects-fix-3 (their pins moved).
  helix: "bc7de57a6322189f", sculpt: "8b1153417f70ce72",
  glow: "324ec8ea61a0a86c", star: "0464345fede69617",
};
const make = (n: PresetName, format: MarketingExportFormat) =>
  marketingExportEffect(n, BRAND, { format });

describe("the html export", () => {
  it("is unchanged byte for byte, for every preset", () => {
    for (const n of ALL) {
      const a = marketingExportEffect(n, BRAND,
        { atlas: "a.jpg", poster: "p.jpg" }).html;
      const b = marketingExportEffect(n, BRAND).html;
      const h = createHash("sha256").update(a + "\u0000" + b)
        .digest("hex").slice(0, 16);
      expect(h, n).toBe(HTML_BEFORE[n]);
    }
    expect(Object.keys(HTML_BEFORE).sort()).toEqual([...ALL].sort());
  });
  it("is the default format, and `code` is the same text", () => {
    const x = marketingExportEffect("orb", BRAND);
    expect(x.format).toBe("html");
    expect(x.code).toBe(x.html);
    expect(x.file).toBe("mf-fx-orb.html");
  });
});

describe("the react export", () => {
  it("compiles as TSX for every preset", async () => {
    for (const n of ALL) {
      const x = make(n, "react");
      expect(x.file).toMatch(/^MarketingFx\w+\.tsx$/);
      const out = await transform(x.code, { loader: "tsx",
        format: "esm", jsx: "automatic" });
      expect(out.code, n).toContain("useEffect");
    }
  });
  it("is self-contained: React is the only import", () => {
    const imports = make("orb", "react").code
      .match(/^import .*$/gm) ?? [];
    expect(imports).toEqual(
      ['import { useEffect, useRef, type CSSProperties } from "react";']);
  });
  it("has props for the settings, cleanup and the reduced-motion "
    + "and still rules", () => {
    const c = make("orb", "react").code;
    for (const p of ["poster", "atlas", "scrollRate", "maxDpr", "budget",
      "force", "className", "style"]) expect(c, p).toContain(p);
    expect(c).toContain("return mfMount(el");
    expect(c).toContain("cancelAnimationFrame");
    expect(c).toContain("removeEventListener(\"pointermove\"");
    expect(c).toContain("io.disconnect()");
    expect(c).toContain("prefers-reduced-motion: reduce");
    expect(c).toContain(
      'if (q.matches) { still("reduced-motion"); return done; }');
    expect(c).toContain('still("no-webgl")');
    expect(c).toContain('data-fx="still"');
    expect(c).toContain("radial-gradient");
  });
});

describe("the svelte export", () => {
  it("compiles with the svelte compiler for every preset", () => {
    for (const n of ALL) {
      const x = make(n, "svelte");
      expect(x.file).toMatch(/^MarketingFx\w+\.svelte$/);
      const out = compile(x.code, { generate: "client",
        filename: x.file });
      expect(out.js.code, n).toContain("onMount");
    }
  });
  it("has props for the settings, cleanup and the same rules", () => {
    const c = make("orb", "svelte").code;
    for (const p of ["poster", "atlas", "scrollRate", "maxDpr", "budget",
      "force"]) expect(c, p).toContain(`export let ${p}`);
    expect(c).toContain("onMount(() => mfMount(box");
    expect(c).toContain("cancelAnimationFrame");
    expect(c).toContain("io.disconnect()");
    expect(c).toContain("prefers-reduced-motion: reduce");
    expect(c).toContain(
      'if (q.matches) { still("reduced-motion"); return done; }');
    expect(c).toContain('data-fx="still"');
  });
});

describe("both components", () => {
  it("bake the same preset: shader, colours and defaults", () => {
    const r = make("glass", "react").code;
    const s = make("glass", "svelte").code;
    const grab = (c: string, k: string) =>
      new RegExp(`const ${k} = (\\[[^]*?\\](?:\\.join\\(""\\))?|[^;]+);`)
        .exec(c)?.[1];
    for (const k of ["VS", "FS", "COLS", "N", "STILL"])
      expect(grab(r, k), k).toBe(grab(s, k));
  });
  it("carry the options given at export as the prop defaults", () => {
    const o = { poster: "p.jpg", atlas: "a.jpg", scrollRate: 1.25,
      maxDpr: 2, budget: false, force: true };
    for (const f of ["react", "svelte"] as const) {
      const c = marketingExportEffect("film", BRAND,
        { ...o, format: f }).code;
      for (const v of ['"p.jpg"', '"a.jpg"', "1.25", " 2", "false",
        "true"]) expect(c, `${f} ${v}`).toContain(v);
    }
  });
  it("stay light (a component, not a bundle)", () => {
    for (const f of ["react", "svelte"] as const)
      expect(make("orb", f).bytes, f).toBeLessThan(40_000);
  });
});
