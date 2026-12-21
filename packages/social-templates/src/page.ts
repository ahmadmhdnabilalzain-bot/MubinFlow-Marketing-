// One slide as one HTML page: the family's layout filled with the
// brand, the copy and the picture. Pure, so it is tested without a
// browser; render.ts puts it through Chromium.
import fs from "node:fs";
import { BASE_CSS } from "./base-css";
import { mix, tokensOf, checkBrand } from "./colour";
import { cellsOf } from "./cells";
import { checkCopy, digitsFor, esc, fitPx } from "./fit";
import { facesOf, stackOf } from "./fonts";
import { ICONS } from "./icons";
import { familyOf } from "./families";
import { runsHtml, visibleOf, widthFactor } from "./runs";
import { RUNS_CSS } from "./runs-css";
import { assertPictureTag } from "./tag";
import { MARKETING_SHAPES, type FamilyDef, type FontKey, type SlideInput }
  from "./types";

const two = (n: number) => String(n).padStart(2, "0");

/** The picture as a data URI, or the brand's own art when there is none. */
function backgroundOf(photo: string | null | undefined,
  t: ReturnType<typeof tokensOf>, business?: string): string {
  if (photo) {
    if (business) assertPictureTag(photo, business);
    const ext = photo.toLowerCase().endsWith(".png") ? "png" : "jpeg";
    const b = fs.readFileSync(photo).toString("base64");
    return `background-image:url(data:image/${ext};base64,${b})`;
  }
  return `background-image:radial-gradient(110% 80% at 88% 8%,${t.a} 0,`
    + `transparent 60%),radial-gradient(90% 70% at 8% 96%,`
    + `${mix(t.a, t.i, 0.55)} 0,transparent 62%),linear-gradient(165deg,`
    + `${mix(t.g, t.a, 0.28)},${mix(t.g, t.i, 0.18)})`;
}

function safeSvg(svg: string): string {
  if (/<script|<foreignObject|\son\w+\s*=|javascript:/i.test(svg)) {
    throw new Error("brand: the logo SVG holds script or a handler");
  }
  return svg;
}

/** Drops each element marked data-if="x" whose value is empty. */
function drop(html: string, vals: Record<string, string>): string {
  return html.replace(/<(\w+)[^>]*data-if="(\w+)"[^>]*>[\s\S]*?<\/\1>/g,
    (m, _t, k: string) => vals[k] ? m : "");
}

export function fill(html: string, vals: Record<string, string>): string {
  return drop(html, vals).replace(/\{(\w+)(?::(\w+))?\}/g,
    (m, k: string, arg?: string) => {
      if (k === "icon") return ICONS[arg ?? ""] ?? "";
      const v = vals[k];
      if (v === undefined) throw new Error(`template: no value for ${m}`);
      return v;
    });
}

type Tokens = ReturnType<typeof tokensOf>;

/** What each {name} of a layout becomes for this slide. */
function valuesOf(inp: SlideInput, t: Tokens): Record<string, string> {
  const c = inp.copy, idx = inp.index ?? 1;
  const d = (x: string) => esc(digitsFor(inp.lang, x));
  const mark = inp.brand.logoSvg
    ? `<span class="logo">${safeSvg(inp.brand.logoSvg)}</span>`
    : `<span class="wm">${esc(inp.brand.name)}</span>`;
  const [n, total] = [two(idx), two(inp.total ?? 1)];
  return { headline: runsHtml(c.headline, inp.lang), kicker: d(c.kicker ?? ""),
    body: d(c.body ?? ""), cta: d(c.cta ?? ""), stat: d(c.stat ?? ""),
    n: d(n), total: d(total),
    pair: `<bdi dir="ltr">${d(n)} / ${d(total)}</bdi>`, brand: mark,
    handle: inp.brand.handle
      ? `<bdi dir="ltr">${esc(inp.brand.handle)}</bdi>` : "",
    ...cellsOf(c.body ?? "", (x) => digitsFor(inp.lang, x)),
    bg: backgroundOf(inp.photo, t, inp.business) };
}

/** The custom properties and font stacks of the page's :root. */
function rootOf(inp: SlideInput, fam: FamilyDef, t: Tokens, hs: number):
string {
  const ar = inp.lang === "ar";
  const fd = ar ? `${stackOf(fam.arabic)},${stackOf(fam.latin)}`
    : stackOf(fam.latin);
  const fb = ar ? `${stackOf("noto")},${stackOf("roboto")}`
    : stackOf("roboto");
  const h = MARKETING_SHAPES[inp.shape].h;
  return `--h:${h}px;--hs:${hs}px;--g:${t.g};--i:${t.i};--a:${t.a};`
    + `--ai:${t.ai};--gs:${t.gs};--is:${t.is};--as:${t.as};--ag:${t.ag};`
    + `--fd:${fd};--fb:${fb}`;
}

export function pageOf(inp: SlideInput,
  fam: FamilyDef = familyOf(inp.family, inp.proof)): string {
  // Limits and fit count what a reader sees, not the marks around it.
  const seen = visibleOf(inp.copy.headline);
  checkBrand(inp.brand);
  checkCopy({ ...inp.copy, headline: seen }, inp.lang);
  const t = tokensOf(inp.brand), ar = inp.lang === "ar";
  const em = (inp.lang === "en" ? fam.em ?? 0.56 : 0.58)
    * widthFactor(inp.copy.headline, inp.lang);
  const hs = fitPx(seen, fam.boxes[inp.role], inp.lang, em);
  const body = fill(fam.html[inp.role], valuesOf(inp, t));
  const keys: FontKey[] = ar ? [fam.arabic, "noto"] : [fam.latin];
  return `<!doctype html><html lang="${inp.lang}" dir="${ar ? "rtl" : "ltr"}">`
    + `<head><meta charset="utf-8"><meta name="viewport" content="width=`
    + `${MARKETING_SHAPES[inp.shape].w}"><style>`
    + `${facesOf([...keys, fam.latin, "roboto"])}\n`
    + `:root{${rootOf(inp, fam, t, hs)}}${BASE_CSS}${fam.css}`
    + `${RUNS_CSS}</style></head>`
    + `<body class="role-${inp.role} shape-${inp.shape.replace(":", "x")} `
    + `f${inp.index ?? 1} fam-${fam.id}">${body}</body></html>`;
}
