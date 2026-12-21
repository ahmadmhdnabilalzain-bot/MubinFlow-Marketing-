// Overlays on finished slides: measure where the headline and the other
// text sit, place the layers clear of them, and lay them over the
// picture. The slide's own pixels outside the layers are not touched.
import fs from "node:fs";
import path from "node:path";
import type { Browser } from "playwright-core";
import { overlaySvg, type OverlayItem, type Placed, type Rect }
  from "./overlay";
import { launch } from "./render";
import { pageOf } from "./page";
import { slidesOf, renderSet, type SetPlan } from "./set";
import { tokensOf } from "./colour";
import { MARKETING_SHAPES, type SlideInput } from "./types";

export { overlaySvg, placeOverlay, OVERLAY_LAYERS, OVERLAY_ANCHORS }
  from "./overlay";
export type { OverlayItem, OverlayLayer, OverlayAnchor, Placed, Rect }
  from "./overlay";

export interface OverlaidSlide {
  file: string; width: number; height: number; placed: Placed[];
}

/** The headline's box, and the boxes of everything else that carries
 * words or a mark: text, icons, and small filled chips and buttons (a
 * picture or a frame is what a layer may go over). */
const MEASURE = `(() => {
  const r = (e) => { const b = e.getBoundingClientRect();
    return { x: b.left, y: b.top, w: b.width, h: b.height }; };
  const h = document.querySelector("h1");
  if (!h) return null;
  const big = innerWidth * document.documentElement.clientHeight * 0.06;
  const filled = (e) => {
    const c = getComputedStyle(e), q = e.getBoundingClientRect();
    return q.width * q.height < big && (c.backgroundColor !==
      "rgba(0, 0, 0, 0)" || c.borderTopWidth !== "0px");
  };
  const text = [...document.querySelectorAll(".s *")].filter((e) =>
    e !== h && !e.contains(h) && !e.closest(".ph,.bleed") && (
    e.textContent && e.textContent.trim() && !e.children.length)).map(r)
    .filter((b) => b.w > 0);
  const marks = [...document.querySelectorAll(".s *")].filter((e) =>
    !e.contains(h) && !e.closest(".ph,.bleed") && (e.tagName === "svg" ||
    filled(e))).map(r).filter((b) => b.w > 0 && b.h > 0);
  return { headline: r(h), text, marks };
})()`;

/** Where the headline and the other words of a slide sit. */
export async function measureSlide(inp: SlideInput, b: Browser):
Promise<{ headline: Rect; text: Rect[]; marks: Rect[] }> {
  const { w, h } = MARKETING_SHAPES[inp.shape];
  const page = await b.newPage({ viewport: { width: w, height: h } });
  try {
    await page.setContent(pageOf(inp), { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    const m = await page.evaluate(MEASURE) as
      { headline: Rect; text: Rect[]; marks: Rect[] } | null;
    if (!m) throw new Error("overlay: the slide has no headline to keep clear");
    return m;
  } finally { await page.close(); }
}

/** Lays `items` over the finished slide `file` and writes `out`. */
export async function overlaySlide(inp: SlideInput, file: string,
  out: string, items: OverlayItem[], browser?: Browser):
  Promise<OverlaidSlide> {
  const { w, h } = MARKETING_SHAPES[inp.shape];
  const b = browser ?? await launch();
  try {
    const m = await measureSlide(inp, b), t = tokensOf(inp.brand);
    const { svg, placed } = overlaySvg({ width: w, height: h,
      lang: inp.lang, headline: m.headline, keepClear: m.text,
      prefer: m.marks, ink: t.i,
      accent: t.a, items });
    const png = /\.png$/i.test(file) ? "png" : "jpeg";
    const src = `data:image/${png};base64,${fs.readFileSync(file)
      .toString("base64")}`;
    const page = await b.newPage({ viewport: { width: w, height: h } });
    try {
      await page.setContent("<!doctype html><meta charset=utf-8><style>"
        + "html,body{margin:0}img,svg{position:absolute;left:0;top:0;"
        + `display:block}</style><img src="${src}" width="${w}" `
        + `height="${h}">${svg}`, { waitUntil: "load" });
      await page.evaluate(() => document.querySelector("img")!.decode());
      const jpg = /\.jpe?g$/i.test(out);
      await page.screenshot({ path: out, type: jpg ? "jpeg" : "png",
        ...(jpg ? { quality: 93 } : {}) });
      return { file: out, width: w, height: h, placed };
    } finally { await page.close(); }
  } finally { if (!browser) await b.close(); }
}

/** Renders a plan, then overlays slide n with `overlays[n]` (none leaves
 * it as it was). Writes slide-n.png into `dir`. */
export async function overlaySet(p: SetPlan, dir: string,
  overlays: (OverlayItem[] | undefined)[], browser?: Browser):
  Promise<OverlaidSlide[]> {
  const b = browser ?? await launch();
  try {
    const raw = path.join(dir, "base");
    const base = await renderSet(p, raw, { ext: "png", browser: b });
    const inputs = slidesOf(p), out: OverlaidSlide[] = [];
    for (const [i, inp] of inputs.entries()) {
      const r = base[i]!, to = path.join(dir, `slide-${i + 1}.png`);
      const items = overlays[i];
      if (items?.length) {
        out.push(await overlaySlide(inp, r.file, to, items, b));
        continue;
      }
      fs.copyFileSync(r.file, to);
      out.push({ file: to, width: r.width, height: r.height, placed: [] });
    }
    return out;
  } finally { if (!browser) await b.close(); }
}
