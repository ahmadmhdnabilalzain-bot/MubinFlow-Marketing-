// The brand guide: thirteen pages, the misuse page never clips, the
// signed story is used when there is one, and the type is embedded.
import { describe, expect, it } from "vitest";
import { guideHtml } from "../src/guide";
import { type Cell, clipFree, misuseCells } from "../src/guide-misuse";
import { layout, lockupNames } from "../src/lockups";
import { drawnOptions } from "../src/letterforms";
import { contrast } from "../src/colour";
import { sidra } from "./brands";
import held from "../../../org/client-arabic/held.json";

const lockups = (id: typeof sidra) =>
  lockupNames(id).map((n) => layout(id, n));

describe("brand guide", () => {
  const html = guideHtml(sidra, lockups(sidra));

  it("is thirteen pages, in order, each with a number", () => {
    expect(html.match(/<section class="page/g)).toHaveLength(13);
    for (let i = 1; i <= 13; i++) expect(html).toContain(`id="p${i}"`);
    expect(html).toContain("13 / 13");
  });

  it("embeds the brand's own fonts, not a system face", () => {
    expect(html).toContain("@font-face");
    expect(html).toContain('font-family:"inter-bold"');
  });

  it("never lets a misuse example clip", () => {
    const wide = { ...sidra, wordmark: { ...sidra.wordmark,
      latin: drawnOptions("Sidra Tea House", "green")[2]!.line } };
    for (const id of [sidra, wide]) {
      const lk = layout(id, "horizontal");
      const cells = misuseCells(id, lk);
      expect(cells).toHaveLength(8);
      for (const c of cells) expect(clipFree(c), c.label).toBe(true);
    }
  });

  it("measures the transformed artwork, not the original", () => {
    const lk = layout(sidra, "horizontal");
    const by = (l: string) => misuseCells(sidra, lk)
      .find((c) => c.label.startsWith(l))!;
    const plain = lk.content.x1 - lk.content.x0;
    const stretched = by("stretch");
    expect(stretched.art.x1 - stretched.art.x0).toBeGreaterThan(plain * 1.5);
    const turned = by("rotate");
    expect(turned.art.y1 - turned.art.y0).toBeGreaterThan(
      lk.content.y1 - lk.content.y0);
  });

  it("the clip check itself fails on a cell that overflows", () => {
    const bad: Cell = { label: "x", svg: "", art: { x0: 0, y0: 0, x1: 100,
      y1: 10 }, view: [0, 0, 60, 10] };
    expect(clipFree(bad)).toBe(false);
  });

  it("sets no overflow:hidden on a misuse figure", () => {
    const rule = /\.no\{[^}]*\}/.exec(html)![0];
    expect(rule).not.toMatch(/overflow/);
  });

  it("uses the signed story and values when given", () => {
    const id = { ...sidra, story: { line: "Tea, slowly made.",
      body: "A house for loose-leaf tea.", values: ["Patience", "Care"] } };
    const g = guideHtml(id, lockups(id));
    expect(g).toContain("Tea, slowly made.");
    expect(g).toContain("Patience");
    expect(html).not.toContain("Tea, slowly made.");
  });
});

describe("Arabic edition of the guide", () => {
  const ar = guideHtml(sidra, lockups(sidra), [], "ar");
  it("is right to left, with the Arabic type and lockup", () => {
    expect(ar).toContain('lang="ar" dir="rtl"');
    expect(ar).toContain("--h:\"noto-sans-arabic-bold\"");
    expect(ar).toContain("سدرة");
    expect(ar).toContain("inset-inline-start");
  });
  it("leaves no page text in English", async () => {
    const { leftovers } = await import("../src/guide-ar");
    const names = [sidra.name, ...sidra.palette.map((c) => c.name),
      ...sidra.palette.map((c) => c.id)];
    // a line held in English until its Arabic is gated (4wa) stays English
    const waiting = Object.values(held.lines["brand-guide"])
      .map((p) => p.join(""));
    expect(leftovers(ar, names).filter((t) => !waiting.includes(t)))
      .toEqual([]);
  });
  it("keeps the English guide in English", () => {
    expect(guideHtml(sidra, lockups(sidra))).not.toContain("دليل الهوية");
  });
});

describe("captions on tiles", () => {
  const tiles = (g: string) => [...g.matchAll(
    new RegExp('<div class="tile" style="background:(#[0-9A-F]{6});' +
      '[\\s\\S]*?<span class="cap" style="color:(#[0-9A-F]{6})"', "g"))]
    .map((m) => [m[1]!, m[2]!] as const);
  for (const lang of ["en", "ar"] as const) {
    it(`every caption reads at 4.5:1 on its own tile (${lang})`, () => {
      const g = guideHtml(sidra, lockups(sidra), [], lang);
      const t = tiles(g);
      expect(t.length).toBeGreaterThanOrEqual(8);   // 3 logo + 5 family
      for (const [bg, fg] of t) {
        expect(contrast(bg, fg), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
      }
    });
  }
  it("gives the three logo tiles the same panel and caption place", () => {
    const g = guideHtml(sidra, lockups(sidra));
    const p3 = g.slice(g.indexOf('id="p3"'), g.indexOf('id="p4"'));
    expect(p3.match(/<div class="tile"/g)).toHaveLength(3);
    expect(p3.match(/<span class="cap"/g)).toHaveLength(3);
  });
});
