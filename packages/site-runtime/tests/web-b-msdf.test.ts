import { describe, expect, it } from "vitest";
import { DataTexture, Scene, type InstancedBufferGeometry } from "three";
import type { Env } from "../src/capabilities";
import {
  STRIDE, coverage, layoutText, levelsOf, median, mountMsdfText,
  planMsdf, recordingShaper, reorder, screenRange, tableShaper, unitsOf,
  writeInstances, MSDF_FRAG, type AtlasJson, type Shaper,
} from "../src/web-b/msdf";

// A shaper with no font: one glyph per character, id = code point,
// width 0.5 em, and a word shaped whole stays whole.
const fake: Shaper = { shape: (t, rtl) => {
  const g = [...t].map((c) => ({ gid: c.codePointAt(0)!, adv: 0.5, dx: 0,
    dy: 0 }));
  return rtl ? g.reverse() : g;
} };
const glyph = { x: 0, y: 0, w: 8, h: 8, l: 0, b: 0, r: 0.2, t: 0.2,
  adv: 0.5 };
const atlas = (chars: string): AtlasJson => ({ version: 1, unitsPerEm: 1000,
  size: 40, range: 4, width: 64, height: 64, glyphs: { "32": { ...glyph,
    w: 0, h: 0 }, ...Object.fromEntries([...chars].map((c, i) =>
    [String(c.codePointAt(0)), { ...glyph, x: (i % 4) * 8,
      y: Math.floor(i / 4) * 8 }])) } });
const ENV: Env = { reducedMotion: false, coarsePointer: false,
  saveData: false, webgl: true, lowMemory: false, width: 1280, dpr: 1 };

describe("direction and units", () => {
  it("reads the base direction from the first strong letter", () => {
    expect(unitsOf("hello", "ltr")[0]!.level).toBe(0);
    expect(unitsOf("مرحبا", "rtl")[0]!.level).toBe(1);
  });
  it("puts a number in Arabic text one level up, read left to right",
    () => {
      const u = unitsOf("عام 2026", "rtl");
      expect(u.map((x) => x.level)).toEqual([1, 1, 2]);
      expect(levelsOf(Array.from("a 12"), "ltr")).toEqual([0, 0, 0, 0]);
    });
  it("reverses an Arabic block inside English and not the English", () => {
    const line = unitsOf("go مرحبا بك now", "ltr").map((unit) => ({ unit }));
    const seen = reorder(line).map((x) => x.unit.text);
    expect(seen).toEqual(["go", " ", "بك", " ", "مرحبا", " ", "now"]);
  });
});

describe("layout", () => {
  it("breaks at spaces only and never inside a word", () => {
    const l = layoutText(fake, "aaaa bbbb cccc", { size: 10, maxWidth: 30 });
    expect(l.lines).toBe(3);
    const rows = new Map<number, string>();
    for (const g of l.glyphs) rows.set(g.y, (rows.get(g.y) ?? "") +
      String.fromCodePoint(g.gid));
    expect([...rows.values()].sort()).toEqual(["aaaa", "bbbb", "cccc"]);
  });
  it("keeps a word wider than the box on one line", () => {
    const l = layoutText(fake, "abcdefgh", { size: 10, maxWidth: 12 });
    expect(l.lines).toBe(1);
    expect(l.glyphs.length).toBe(8);
  });
  it("mirrors: Arabic sits at the right edge, English at the left",
    () => {
      const ar = layoutText(fake, "مرحبا", { size: 10, maxWidth: 100 });
      const en = layoutText(fake, "hello", { size: 10, maxWidth: 100 });
      expect(Math.max(...ar.glyphs.map((g) => g.x + 5))).toBeCloseTo(100);
      expect(Math.min(...en.glyphs.map((g) => g.x))).toBeCloseTo(0);
    });
  it("lays both digit sets side by side in reading order", () => {
    const l = layoutText(fake, "2026 ٢٠٢٦", { size: 10 });
    const text = l.glyphs.map((g) => String.fromCodePoint(g.gid)).join("");
    expect(text).toBe("2026 ٢٠٢٦");
  });
});

describe("the instance buffer", () => {
  const chars = "helowrd";
  it("writes one quad per inked glyph and reports what is missing", () => {
    const l = layoutText(fake, "hello z", { size: 10 });
    const out = new Float32Array(STRIDE * 16);
    const w = writeInstances(l, atlas(chars), 10, out);
    expect(w.count).toBe(5);              // the space has no ink
    expect(w.missing).toEqual([0x7a]);    // z is not in the atlas
  });
  it("truncates at capacity instead of growing the buffer", () => {
    const l = layoutText(fake, "hellohello", { size: 10 });
    const w = writeInstances(l, atlas(chars), 10,
      new Float32Array(STRIDE * 4));
    expect([w.count, w.truncated]).toEqual([4, true]);
  });
  it("a text change rewrites one buffer and leaves the texture alone",
    () => {
      const tex = new DataTexture(new Uint8Array(64 * 64 * 4), 64, 64);
      tex.needsUpdate = true;
      const scene = new Scene();
      const m = mountMsdfText({ atlas: atlas(chars), texture: tex,
        shaper: fake, env: ENV, text: "hello", size: 10, parent: scene });
      const texV = tex.version, bufV = m.bufferVersion();
      const geoCount = () =>
        (m.mesh!.geometry as InstancedBufferGeometry).instanceCount;
      expect(geoCount()).toBe(5);
      const r = m.setText("word");
      expect(geoCount()).toBe(4);
      expect(r!.count).toBe(4);
      expect(m.bufferVersion()).toBe(bufV + 1);
      expect(tex.version).toBe(texV);
      m.dispose();
      expect(scene.children.length).toBe(0);
    });
});

describe("forms and the shader", () => {
  it("gives a still without GL, with a data saver or reduced motion", () => {
    for (const env of [{ ...ENV, webgl: false }, { ...ENV, saveData: true },
      { ...ENV, reducedMotion: true }]) {
      expect(planMsdf(env).form).toBe("still");
      const m = mountMsdfText({ atlas: atlas("a"), texture:
        new DataTexture(new Uint8Array(4), 1, 1), shaper: fake, env,
      text: "a", size: 1 });
      expect([m.form, m.mesh]).toEqual(["still", null]);
    }
    expect(planMsdf({ ...ENV, coarsePointer: true }).form).toBe("phone");
    expect(planMsdf(ENV).form).toBe("full");
  });
  it("holds the GLSL to the median and coverage formulas", () => {
    expect(median(0.2, 0.9, 0.6)).toBe(0.6);
    expect(coverage(0.5, 4)).toBeCloseTo(0.5);
    expect(coverage(1, 4)).toBe(1);
    expect(coverage(0, 4)).toBe(0);
    expect(screenRange(4, 0.25)).toBe(16);
    expect(screenRange(4, 8)).toBe(1);
    expect(MSDF_FRAG).toContain("max(min(r, g), min(max(r, g), b))");
    expect(MSDF_FRAG).toContain("range * (sd - 0.5) + 0.5");
    expect(MSDF_FRAG).toContain("fwidth(vUv)");
  });
});

describe("baked shaping", () => {
  it("answers from a table made by a recorded run, and says when not", () => {
    const rec = recordingShaper(fake);
    layoutText(rec, "ab مرحبا", { size: 10 });
    const baked = tableShaper(rec.table);
    const a = layoutText(baked, "ab مرحبا", { size: 10 });
    expect(a.glyphs.length).toBe(8);
    expect(() => layoutText(baked, "zzz", { size: 10 })).toThrow(/ahead/);
  });
});
