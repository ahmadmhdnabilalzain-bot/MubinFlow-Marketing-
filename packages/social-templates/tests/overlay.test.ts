// Overlays: drawn layers laid over a finished slide. A layer never
// covers the headline, an anchor names the place, Arabic mirrors the
// arrow, and the picture keeps its size.
import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser } from "playwright-core";
import { OVERLAY_ANCHORS, OVERLAY_LAYERS, overlaySvg, placeOverlay,
  type OverlaySpec, type Rect } from "../src/overlay";
import { measureSlide, overlaySet, overlaySlide } from "../src/overlay-set";
import { chromiumReady, launch, renderSlide } from "../src/render";
import { MARKETING_SHAPES, type MarketingShape } from "../src/types";
import { AR, EN, input, tmp } from "./kit";

const HEAD: Rect = { x: 120, y: 480, w: 840, h: 280 };
const spec = (o: Partial<OverlaySpec> = {}): OverlaySpec => ({ width: 1080,
  height: 1350, lang: "en", headline: HEAD, ink: "#3A2417",
  accent: "#B4572B", items: [], ...o });
const hits = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w
  && a.y < b.y + b.h && b.y < a.y + a.h;

describe("placement, without a browser", () => {
  it("never covers the headline box, whatever the anchor", () => {
    for (const layer of OVERLAY_LAYERS) for (const anchor of OVERLAY_ANCHORS) {
      for (const lang of ["en", "ar"] as const) {
        const [p] = placeOverlay(spec({ lang, items: [{ layer, anchor }] }));
        expect(hits(p!.rect, HEAD), `${layer} ${anchor} ${lang}`).toBe(false);
      }
    }
  });

  it("moves a layer whose anchor is taken and says so", () => {
    const wide: Rect = { x: 24, y: 24, w: 1032, h: 700 };
    const [p] = placeOverlay(spec({ headline: wide,
      items: [{ layer: "burst", anchor: "top-end" }] }));
    expect(p!.moved).toBe(true);
    expect(p!.at).not.toBe("top-end");
    expect(hits(p!.rect, wide)).toBe(false);
  });

  it("keeps clear of other text and of layers already placed", () => {
    const kick: Rect = { x: 800, y: 24, w: 230, h: 60 };
    const [a, b] = placeOverlay(spec({ keepClear: [kick], items: [
      { layer: "sparkle", anchor: "top-end" },
      { layer: "burst", anchor: "top-end" }] }));
    expect(hits(a!.rect, kick)).toBe(false);
    expect(hits(a!.rect, b!.rect)).toBe(false);
  });

  it("places from a named anchor, and start follows the language", () => {
    const at = (lang: "en" | "ar", anchor: (typeof OVERLAY_ANCHORS)[number]) =>
      placeOverlay(spec({ lang, items: [{ layer: "circle", anchor }] }))[0]!;
    const en = at("en", "top-end"), ar = at("ar", "top-end");
    expect([en.rect.x + en.rect.w, en.rect.y]).toEqual([1080 - 24, 24]);
    expect(ar.rect.x).toBe(24);
    expect(at("en", "bottom-start").rect.x).toBe(24);
    expect(at("ar", "bottom-start").rect.x + at("ar", "bottom-start").rect.w)
      .toBe(1080 - 24);
    const below = placeOverlay(spec({ items: [{ layer: "scribble",
      anchor: "headline-below" }] }))[0]!;
    expect(below.moved).toBe(false);
    expect(below.rect.y).toBe(HEAD.y + HEAD.h + 14);
    expect(below.rect.x).toBe(HEAD.x);
  });

  it("keeps a story's words and layers out of the covered bands", () => {
    const [p] = placeOverlay(spec({ height: 1920, headline: { x: 80, y: 700,
      w: 920, h: 400 }, items: [{ layer: "sparkle", anchor: "top-end" },
      ] }));
    expect(p!.rect.y).toBeGreaterThanOrEqual(250);
    expect(p!.rect.y + p!.rect.h).toBeLessThanOrEqual(1920 - 340);
  });

  it("mirrors the arrow for Arabic and not for English", () => {
    const it = [{ layer: "arrow" as const, anchor: "top-start" as const }];
    const en = overlaySvg(spec({ items: it }));
    const ar = overlaySvg(spec({ lang: "ar", items: it }));
    expect(en.svg).not.toContain("scale(-1 1)");
    expect(ar.svg).toContain("scale(-1 1)");
    expect(en.placed[0]!.rect.x).toBe(24);
    expect(ar.placed[0]!.rect.x + ar.placed[0]!.rect.w).toBe(1080 - 24);
    expect(overlaySvg(spec({ items: it })).svg).toBe(en.svg);
  });

  it("refuses what it cannot draw safely", () => {
    const one = (o: object) => () => placeOverlay(spec({ items: [
      { layer: "arrow", anchor: "centre", ...o }] }));
    expect(one({ colour: "red;}</style><script>" })).toThrow(/hex/);
    expect(one({ size: 5 })).toThrow(/size/);
    expect(one({ layer: "sticker" })).toThrow(/no layer/);
    expect(one({ anchor: "nowhere" })).toThrow(/no anchor/);
    const svg = overlaySvg(spec({ items: OVERLAY_LAYERS.map((layer) =>
      ({ layer, anchor: "centre" as const })).slice(0, 1) })).svg;
    expect(svg).not.toMatch(/<script|onload|href/i);
  });

  it("throws when nothing is clear instead of covering words", () => {
    const all: Rect = { x: 0, y: 0, w: 1080, h: 1350 };
    expect(() => placeOverlay(spec({ headline: all, items: [
      { layer: "tape", anchor: "top-start" }] }))).toThrow(/no clear place/);
  });
});

// Without a Chromium the pictures cannot be made: skip, as render does.
const live = chromiumReady() ? describe : describe.skip;
let b: Browser;
beforeAll(async () => { if (chromiumReady()) b = await launch(); });
afterAll(async () => { await b?.close(); });

const pngSize = (f: string): [number, number] => {
  const h = fs.readFileSync(f);
  return [h.readUInt32BE(16), h.readUInt32BE(20)];
};

/** How many pixels of `r` differ between two PNG files. */
async function changed(a: string, c: string, r: Rect): Promise<number> {
  const page = await b.newPage();
  const uri = (f: string) => `data:image/png;base64,${
    fs.readFileSync(f).toString("base64")}`;
  const n = await page.evaluate(async ([ua, uc, q]) => {
    const load = (u: string) => new Promise<HTMLImageElement>((ok) => {
      const i = new Image(); i.onload = () => ok(i); i.src = u; });
    const px = async (u: string) => {
      const i = await load(u), cv = document.createElement("canvas");
      cv.width = i.width; cv.height = i.height;
      const x = cv.getContext("2d")!; x.drawImage(i, 0, 0);
      return x.getImageData(Math.floor(q.x), Math.floor(q.y),
        Math.ceil(q.w), Math.ceil(q.h)).data;
    };
    const [p, s] = [await px(ua as string), await px(uc as string)];
    let k = 0;
    for (let i = 0; i < p.length; i++) if (p[i] !== s[i]) k++;
    return k;
  }, [uri(a), uri(c), r] as const);
  await page.close();
  return n;
}

const ALL = OVERLAY_LAYERS.map((layer, i) => ({ layer,
  anchor: OVERLAY_ANCHORS[[7, 1, 3, 4, 2, 5][i]!]! }));

live("over a real slide", () => {
  for (const shape of Object.keys(MARKETING_SHAPES) as MarketingShape[]) {
    for (const lang of ["en", "ar"] as const) {
      it(`keeps the headline and the size: ${shape} ${lang}`, async () => {
        const dir = tmp(`ov-${shape.replace(":", "x")}-${lang}`);
        const inp = input({ shape, lang, family: "hearth",
          role: shape === "9:16" ? "story" : "post",
          copy: lang === "en" ? EN : AR });
        const base = path.join(dir, "base.png"), out = path.join(dir, "o.png");
        await renderSlide(inp, base, b);
        const m = await measureSlide(inp, b);
        const r = await overlaySlide(inp, base, out, ALL.slice(0, 3), b);
        expect(pngSize(out)).toEqual([MARKETING_SHAPES[shape].w,
          MARKETING_SHAPES[shape].h]);
        expect([r.width, r.height]).toEqual(pngSize(base));
        expect(await changed(base, out, m.headline)).toBe(0);
        const whole = { x: 0, y: 0, w: r.width, h: r.height };
        expect(await changed(base, out, whole)).toBeGreaterThan(2000);
      });
    }
  }

  it("lays every layer over a set and leaves bare slides alone", async () => {
    const dir = tmp("ov-set");
    const brand = input().brand;
    const rs = await overlaySet({ kind: "carousel", shape: "4:5",
      lang: "en", brand, family: "hearth", proof: true, slides: [
        { copy: EN }, { copy: { headline: "Mint, dates, brass" } },
        { copy: { headline: "Book a table", cta: "Message us" } }] }, dir,
    [[{ layer: "sparkle", anchor: "top-end" }], undefined,
      [{ layer: "scribble", anchor: "headline-below" }]], b);
    expect(rs.map((x) => x.placed.length)).toEqual([1, 0, 1]);
    for (const x of rs) expect(pngSize(x.file)).toEqual([1080, 1350]);
    const base = path.join(dir, "base", "slide-2.png");
    expect(fs.readFileSync(rs[1]!.file).equals(fs.readFileSync(base)))
      .toBe(true);
  });
});
