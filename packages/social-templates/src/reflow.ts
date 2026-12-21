// One post made into every network size (cap-map T18). The slide
// layouts of the families are drawn for 1:1, 4:5 and 9:16; this module
// lays the same copy out again, fluidly, for the other shapes the
// networks deliver: the picture keeps its focal point, the words keep
// their size floors, and nothing is stretched. Sizes come from the
// delivery profiles named beside each shape; the tests hold them there.
import fs from "node:fs";
import path from "node:path";
import type { Browser } from "playwright-core";
import { checkBrand, mix, tokensOf, type Tokens } from "./colour";
import { checkCopy, digitsFor, esc, fitPx } from "./fit";
import { facesOf, stackOf } from "./fonts";
import { fill } from "./page";
import { visibleOf } from "./runs";
import { REFLOW_AUDIT, REFLOW_CSS, REFLOW_FIT } from "./reflow-css";
import { launch } from "./render";
import { assertPictureTag } from "./tag";
import { MARKETING_SHAPES, type Lang, type Rendered, type SlideCopy,
  type SocialBrand } from "./types";

export type ReflowShape = "1:1" | "4:5" | "1.91:1" | "2:3" | "16:9"
  | "4:3";

/** Size in px and the delivery profiles the size is taken from. A
 * shape no profile fixes (4:3) names the profiles that accept it. */
export const REFLOW_SHAPES: Record<ReflowShape,
  { w: number; h: number; profiles: string[] }> = {
  "1:1": { ...MARKETING_SHAPES["1:1"],
    profiles: ["meta-ads.carousel-card-square"] },
  "4:5": { ...MARKETING_SHAPES["4:5"],
    profiles: ["instagram.feed-image"] },
  "1.91:1": { w: 1200, h: 628,
    profiles: ["linkedin-ads.single-image-landscape",
      "google-ads.pmax-landscape"] },
  "2:3": { w: 1000, h: 1500,
    profiles: ["pinterest.image-pin", "pinterest.ad-image"] },
  "16:9": { w: 1920, h: 1080,
    profiles: ["youtube.thumbnail", "x.image"] },
  "4:3": { w: 1440, h: 1080, profiles: ["gbp.photo", "x.image"] },
};

/** Where each shape of one post goes: platform, placement, profile. */
export const REFLOW_PLACEMENTS: { platform: string; placement: string;
  shape: ReflowShape; profile: string }[] = [
  { platform: "Meta", placement: "Instagram feed", shape: "4:5",
    profile: "instagram.feed-image" },
  { platform: "Meta", placement: "carousel card, square", shape: "1:1",
    profile: "meta-ads.carousel-card-square" },
  { platform: "LinkedIn", placement: "single image, landscape",
    shape: "1.91:1", profile: "linkedin-ads.single-image-landscape" },
  { platform: "X", placement: "image post", shape: "16:9",
    profile: "x.image" },
  { platform: "Pinterest", placement: "image pin", shape: "2:3",
    profile: "pinterest.image-pin" },
  { platform: "Google Business Profile", placement: "photo",
    shape: "4:3", profile: "gbp.photo" },
];

/** Where the picture's subject sits: 0 is the left or top edge, 1 the
 * right or bottom. The crop keeps this point in view. */
export interface Focus { x: number; y: number }

export interface ReflowInput {
  shape: ReflowShape; lang: Lang; brand: SocialBrand; copy: SlideCopy;
  photo?: string | null; focus?: Focus;
  /** The business the picture was made for; a mismatch is refused. */
  business?: string;
}

export interface ReflowRendered extends Rendered { shape: ReflowShape }

/** Share of the height the picture takes when the words sit under it. */
const PICTURE_SHARE: Record<ReflowShape, number> = { "1:1": 0.44,
  "4:5": 0.5, "1.91:1": 1, "2:3": 0.54, "16:9": 1, "4:3": 0.44 };
const SIDE = new Set<ReflowShape>(["1.91:1", "16:9"]);
const SIDE_PANEL = 0.56;

const clamp = (v: number) => Number.isFinite(v)
  ? Math.min(1, Math.max(0, v)) : 0.5;
const pct = (v: number) => Math.round(clamp(v) * 1000) / 10;

function art(t: Tokens): string {
  return `background-image:radial-gradient(110% 80% at 88% 8%,${t.a} 0,`
    + `transparent 60%),radial-gradient(90% 70% at 8% 96%,`
    + `${mix(t.a, t.i, 0.55)} 0,transparent 62%),linear-gradient(165deg,`
    + `${mix(t.g, t.a, 0.28)},${mix(t.g, t.i, 0.18)})`;
}

function picture(i: ReflowInput, t: Tokens): string {
  if (!i.photo) return art(t);
  if (i.business) assertPictureTag(i.photo, i.business);
  const ext = i.photo.toLowerCase().endsWith(".png") ? "png" : "jpeg";
  return `background-image:url(data:image/${ext};base64,`
    + `${fs.readFileSync(i.photo).toString("base64")})`;
}

/** Sizes and tracks the page is set with, for one shape and headline. */
export function geometryOf(i: ReflowInput) {
  const { w, h } = REFLOW_SHAPES[i.shape];
  const side = SIDE.has(i.shape);
  const pad = Math.round(Math.min(w, h) * (side ? 0.07 : 0.055));
  const panelW = side ? Math.round(w * SIDE_PANEL) : w;
  const lines = side ? 4 : i.shape === "4:3" ? 2 : 3;
  const max = side ? 60 : Math.min(84, Math.round(w * 0.072));
  const hs = fitPx(visibleOf(i.copy.headline), { w: panelW - 2 * pad,
    lines, max, min: 36 }, i.lang);
  const picH = Math.round(h * PICTURE_SHARE[i.shape]);
  return { w, h, side, pad, hs, pic: side ? 0 : picH,
    gap: Math.round(pad * 0.4),
    cols: side ? `${panelW}px 1fr` : "1fr",
    rows: side ? "1fr" : `${picH}px 1fr` };
}

const BODY = `<div class="s">{order}</div>`;
const TEXT = `<div class="txt"><div class="hd">{brand}</div>`
  + `<p class="k" data-if="kicker">{kicker}</p><h1>{headline}</h1>`
  + `<p class="b" data-if="body">{body}</p><div class="act">`
  + `<span class="st" data-if="stat">{stat}</span>`
  + `<span class="cta" data-if="cta">{cta}</span></div></div>`;

function valuesOf(i: ReflowInput, t: Tokens, side: boolean) {
  const d = (x: string) => esc(digitsFor(i.lang, x));
  const c = i.copy;
  const mark = i.brand.logoSvg
    ? `<span class="logo">${i.brand.logoSvg}</span>`
    : `<span class="wm">${esc(i.brand.name)}</span>`;
  const text = fill(TEXT, { brand: mark, kicker: d(c.kicker ?? ""),
    headline: d(visibleOf(c.headline)), body: d(c.body ?? ""),
    stat: d(c.stat ?? ""), cta: d(c.cta ?? "") });
  const pic = `<div class="pic" style="${picture(i, t)}"></div>`;
  return { order: side ? text + pic : pic + text };
}

function safeLogo(svg: string | undefined): void {
  if (svg && /<script|<foreignObject|\son\w+\s*=|javascript:/i.test(svg)) {
    throw new Error("brand: the logo SVG holds script or a handler");
  }
}

/** The page of one reflowed post. Pure, so it is tested without a
 * browser. Refuses what a family layout refuses: a bad brand, copy over
 * its limits, a picture tagged for another business. */
export function reflowPage(i: ReflowInput): string {
  checkBrand(i.brand);
  checkCopy({ ...i.copy, headline: visibleOf(i.copy.headline) }, i.lang);
  safeLogo(i.brand.logoSvg);
  const t = tokensOf(i.brand), g = geometryOf(i), ar = i.lang === "ar";
  const f = i.focus ?? { x: 0.5, y: 0.5 };
  const fd = ar ? `${stackOf("kufi")},${stackOf("fraunces")}`
    : stackOf("fraunces");
  const fb = ar ? `${stackOf("noto")},${stackOf("roboto")}`
    : stackOf("roboto");
  const root = `--w:${g.w}px;--h:${g.h}px;--hs:${g.hs}px;--pad:${g.pad}px;`
    + `--gap:${g.gap}px;--cols:${g.cols};--rows:${g.rows};`
    + `--focus:${pct(f.x)}% ${pct(f.y)}%;--g:${t.g};--i:${t.i};--a:${t.a};`
    + `--ai:${t.ai};--as:${t.as};--is:${t.is};--fd:${fd};--fb:${fb};`
    + `--rule:${g.side ? "0" : `6px solid ${t.a}`}`;
  const keys = ar ? ["kufi", "noto", "fraunces", "roboto"] as const
    : ["fraunces", "roboto"] as const;
  return `<!doctype html><html lang="${i.lang}" dir="${ar ? "rtl" : "ltr"}">`
    + `<head><meta charset="utf-8"><meta name="viewport" content="width=`
    + `${g.w}"><style>${facesOf([...keys])}\n:root{${root}}${REFLOW_CSS}`
    + `</style></head><body class="reflow shape-${slug(i.shape)}" `
    + `data-pic="${g.pic}">`
    + `${fill(BODY, valuesOf(i, t, g.side))}</body></html>`;
}

export const slug = (s: ReflowShape): string => s.replace(":", "x");

/** Renders one post at one shape to `out` (.png or .jpg). */
export async function reflowSlide(i: ReflowInput, out: string,
  browser?: Browser): Promise<ReflowRendered> {
  const { w, h } = REFLOW_SHAPES[i.shape];
  const html = reflowPage(i);
  const b = browser ?? await launch();
  try {
    const page = await b.newPage({ viewport: { width: w, height: h } });
    try {
      await page.setContent(html, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(REFLOW_FIT);
      const overflow = await page.evaluate(REFLOW_AUDIT) as string[];
      const jpg = /\.jpe?g$/i.test(out);
      await page.screenshot({ path: out, type: jpg ? "jpeg" : "png",
        ...(jpg ? { quality: 93 } : {}) });
      return { file: out, width: w, height: h, overflow, shape: i.shape };
    } finally { await page.close(); }
  } finally {
    if (!browser) await b.close();
  }
}

/** One post into each shape, as reflow-<shape>.jpg in `dir`. A shape
 * whose words spill is an error naming it, unless `allowSpill`. */
export async function reflowSet(base: Omit<ReflowInput, "shape">,
  shapes: ReflowShape[], dir: string,
  o: { ext?: "jpg" | "png"; allowSpill?: boolean } = {}):
  Promise<ReflowRendered[]> {
  fs.mkdirSync(dir, { recursive: true });
  const b = await launch();
  const out: ReflowRendered[] = [];
  try {
    for (const shape of shapes) {
      const f = path.join(dir, `reflow-${slug(shape)}.${o.ext ?? "jpg"}`);
      const r = await reflowSlide({ ...base, shape }, f, b);
      if (r.overflow.length && !o.allowSpill) {
        throw new Error(`reflow ${shape}: ${r.overflow.join("; ")}`);
      }
      out.push(r);
    }
  } finally {
    await b.close();
  }
  return out;
}
