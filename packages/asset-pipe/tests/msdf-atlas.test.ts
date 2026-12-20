// The atlas built from a real Arabic and Latin font, with the real
// shaper: joined forms, a word that is never split, both digit sets.
import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import sharp from "sharp";
import {
  buildMsdfAtlas, defaultCorpus, hbShaper, type MsdfAtlas,
} from "../src/msdf-atlas";
import { layoutText, writeInstances } from
  "../../site-runtime/src/web-b/msdf/text";

const FONT = new Uint8Array(readFileSync(new URL(
  "../../brand-kit/fonts/NotoSansArabic-Regular.ttf", import.meta.url)));
const shaper = hbShaper(FONT);
let atlas: MsdfAtlas;
beforeAll(async () => { atlas = await buildMsdfAtlas(FONT, defaultCorpus()); },
  60000);

const ids = (t: string, rtl: boolean): number[] =>
  shaper.shape(t, rtl).map((g) => g.gid);

describe("the atlas", () => {
  it("is keyed by glyph id and its picture matches its table", async () => {
    const meta = await sharp(atlas.png).metadata();
    expect([meta.width, meta.height, meta.channels]).toEqual(
      [atlas.json.width, atlas.json.height, 3]);
    expect(Object.keys(atlas.json.glyphs).length).toBeGreaterThan(100);
    for (const g of Object.values(atlas.json.glyphs)) {
      expect(g.x + g.w).toBeLessThanOrEqual(atlas.json.width);
      expect(g.y + g.h).toBeLessThanOrEqual(atlas.json.height);
    }
  });
  it("holds a real distance field: inside above half, outside below",
    async () => {
      const { data, info } = await sharp(atlas.png).raw()
        .toBuffer({ resolveWithObject: true });
      const g = atlas.json.glyphs[String(ids("I", false)[0])]!;
      const at = (x: number, y: number) => {
        const o = ((g.y + y) * info.width + g.x + x) * 3;
        const [r, gg, b] = [data[o]!, data[o + 1]!, data[o + 2]!];
        return Math.max(Math.min(r, gg), Math.min(Math.max(r, gg), b));
      };
      expect(at(Math.floor(g.w / 2), Math.floor(g.h / 2))).toBeGreaterThan(
        140);
      expect(at(0, Math.floor(g.h / 2))).toBeLessThan(110);
    });
});

describe("Arabic is shaped before the atlas lookup", () => {
  const word = "مرحبا";
  it("takes joined forms that no single character owns", () => {
    const joined = ids(word, true);
    const alone = [...word].flatMap((c) => ids(c, true));
    expect(joined).not.toEqual(alone.slice().reverse());
    for (const id of joined) expect(atlas.json.glyphs[String(id)])
      .toBeDefined();
  });
  it("never splits a word across lines", () => {
    const text = `${word} ${word} ${word} ${word}`;
    const wide = layoutText(shaper, text, { size: 40 });
    const wordW = layoutText(shaper, word, { size: 40 }).width;
    const l = layoutText(shaper, text, { size: 40,
      maxWidth: wordW * 1.4 });
    expect(l.lines).toBe(4);
    const rows = new Map<number, number>();
    for (const g of l.glyphs) rows.set(Math.round(g.y),
      (rows.get(Math.round(g.y)) ?? 0) + 1);
    const perWord = ids(word, true).length;
    expect([...rows.values()]).toEqual([perWord, perWord, perWord, perWord]);
    expect(wide.lines).toBe(1);
  });
  it("lays a right-to-left word out right to left", () => {
    const l = layoutText(shaper, word, { size: 40 });
    expect(l.dir).toBe("rtl");
    const first = shaper.shape(word, true)[0]!.gid;
    expect(l.glyphs[0]!.gid).toBe(first);     // leftmost is the last letter
  });
});

describe("both digit sets", () => {
  it("draws western and eastern digits, each in its own glyphs", () => {
    const west = ids("2026", false), east = ids("٢٠٢٦", false);
    expect(west).not.toEqual(east);
    for (const id of [...west, ...east]) expect(atlas.json.glyphs[String(id)])
      .toBeDefined();
  });
  it("keeps a number reading left to right inside Arabic text", () => {
    const l = layoutText(shaper, "عام ٢٠٢٦", { size: 40 });
    const east = ids("٢٠٢٦", false);
    const xs = l.glyphs.filter((g) => east.includes(g.gid))
      .map((g) => [g.gid, g.x] as const);
    expect(xs.map((p) => p[0])).toEqual(east);       // 2 0 2 6, ascending x
    expect(xs.every((p, i) => i === 0 || p[1] > xs[i - 1]![1])).toBe(true);
    const out = new Float32Array(8 * 64);
    expect(writeInstances(l, atlas.json, 40, out).missing).toEqual([]);
  });
});
