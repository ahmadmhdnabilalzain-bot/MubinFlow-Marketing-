import type { SiteData } from "./site-data";
import type { MarketingCopy, MarketingLang,
  MarketingTemplateSettings } from "./types";
import { MARKETING_SAMPLES } from "./copy";
import { CSS_BASE } from "./css-base";
import { CSS_BLOCKS } from "./css-blocks";
import { CSS_APP } from "./css-app";
import { MARKETING_SEND_JS } from "./send-js";
import { marketingPalette } from "./colour";
import { esc } from "./html";
import { marketingArtDataUri, marketingArtId } from "./art";
import { MARKETING_HEADS } from "./copy-heads";
import { marketingBlockById, marketingTemplateById,
  marketingTemplateControls } from "./registry";
import { marketingNormalise } from "./schema";

export const MARKETING_TEMPLATE_CSS = CSS_BASE + CSS_BLOCKS + CSS_APP;

/** Reveal on scroll, the tab buttons and the forms; no more runs. */
const SCRIPT = `(function(){var r=document.querySelector(".mt");
r.classList.add("js");var q=matchMedia("(prefers-reduced-motion:reduce)");
var els=r.querySelectorAll(".mt-rise");
if(q.matches||!("IntersectionObserver" in window)){
els.forEach(function(e){e.classList.add("in")});}
else{var o=new IntersectionObserver(function(a){a.forEach(function(x){
if(x.isIntersecting){x.target.classList.add("in");o.unobserve(x.target)}
})},{threshold:.1});els.forEach(function(e){o.observe(e)});}
r.querySelectorAll(".mt-tabs").forEach(function(g){
g.addEventListener("click",function(e){var b=e.target.closest("button");
if(!b)return;g.querySelectorAll("button").forEach(function(x){
x.setAttribute("aria-pressed",String(x===b))})})});
${MARKETING_SEND_JS}
wireForms(r)})();`;

export interface MarketingRenderOptions {
  settings?: unknown;
  /** Words to replace; unknown keys throw. */
  copy?: Partial<MarketingCopy>;
  /** The client's data for the site blocks (form, booking, blog, shop). */
  site?: SiteData;
  /** Sample pages only: without it a contact form needs an address. */
  preview?: boolean;
  /** Block ids to use instead of the template's own (marketingLayoutFor). */
  blocks?: string[];
}

export interface MarketingRendered {
  id: string;
  lang: MarketingLang;
  settings: MarketingTemplateSettings;
  /** The markup inside the wrapper. */
  body: string;
  /** A whole page: one file, no network. */
  html: string;
}

function copyFor(sample: string, lang: MarketingLang,
  over: Partial<MarketingCopy> | undefined): MarketingCopy {
  const base = MARKETING_SAMPLES[sample]?.[lang];
  if (!base) throw new Error(`unknown sample: ${sample}`);
  const out: MarketingCopy = { ...base };
  for (const [k, v] of Object.entries(over ?? {})) {
    if (!Object.hasOwn(base, k)) throw new Error(`unknown copy field: ${k}`);
    (out as unknown as Record<string, unknown>)[k] = v;
  }
  return out;
}

const vars = (s: MarketingTemplateSettings): string => {
  const p = marketingPalette(s);
  return `--ink:${p.ink};--paper:${p.paper};--surface:${p.surface};`
    + `--accent:${p.accent};--accent-text:${p.accentText};`
    + `--on-accent:${p.onAccent};`
    + `--r:${s["radius"]}px;--d:${s["density"]};--m:${s["motion"]}`;
};

const EMPTY_MENU = new RegExp('<details class="mt-menu"><summary[^>]*>'
  + '(?:(?!</summary>)[\\s\\S])*</summary><div></div></details>', "g");

/** A link to a part of the page that was not drawn is not drawn either:
 * the brand stays as words, and a menu left empty goes with its links. */
export function liveLinks(inner: string): string {
  const ids = new Set([...inner.matchAll(/ id="([^"]*)"/g)]
    .map((m) => m[1]));
  return inner.replace(/<a ([^>]*?)href="#([^"]*)"([^>]*)>([\s\S]*?)<\/a>/g,
    (all, a: string, to: string, b: string, words: string) => {
      if (ids.has(to)) return all;
      return /mt-brand/.test(a + b) ? `<span ${a}${b}>${words}</span>` : "";
    })
    .replace(/<nav aria-label="Main"><\/nav>/g, "")
    .replace(EMPTY_MENU, "");
}

/** The template's parts, before they are put in a page or a project. */
export interface MarketingParts {
  id: string; lang: MarketingLang;
  settings: MarketingTemplateSettings;
  /** Wrapper class, direction, language, style (colours, no picture). */
  cls: string; dir: string; style: string; inner: string;
  /** The id of the picture the template wears, or null. */
  artId: string | null; title: string;
}

export function marketingTemplateParts(id: string,
  opts: MarketingRenderOptions = {}): MarketingParts {
  const def = marketingTemplateById(id);
  const settings = marketingNormalise(marketingTemplateControls(id),
    opts.settings ?? {});
  const lang = settings["lang"] as MarketingLang;
  const t = copyFor(def.sample, lang, opts.copy);
  const artId = marketingArtId(id, def.family, def.sample);
  const heads = MARKETING_HEADS[def.sample]![lang];
  const drawn = opts.blocks ?? def.blocks;
  const inner = liveLinks(drawn.map((b) =>
    marketingBlockById(b).render({ s: settings, t, lang, h: heads,
      art: artId !== null,
      ...(opts.preview ? { preview: true } : {}),
      ...(opts.site ? { site: opts.site } : {}) })).join("\n"));
  const cls = `mt${settings["dark"] === true ? " mt-dark" : ""}${
    settings["display"] === "serif" ? " mt-serif" : ""}${
    drawn.length === 1 ? " mt-solo" : ""}`;
  return { id, lang, settings, cls, dir: lang === "ar" ? "rtl" : "ltr",
    style: vars(settings), inner, artId, title: t.brand };
}

export function marketingTemplateRender(id: string,
  opts: MarketingRenderOptions = {}): MarketingRendered {
  const p = marketingTemplateParts(id, opts);
  const art = p.artId ? `;--art:url(${marketingArtDataUri(p.artId)})` : "";
  const body = `<div class="${p.cls}" dir="${p.dir}" lang="${p.lang}" `
    + `style="${p.style}${art}">\n${p.inner}\n</div>`;
  const html = `<!doctype html>\n<html lang="${p.lang}" dir="${p.dir}">\n`
    + `<head><meta charset="utf-8"><meta name="viewport" `
    + `content="width=device-width,initial-scale=1">\n`
    + `<title>${esc(p.title)}</title>\n`
    + `<style>body{margin:0}${MARKETING_TEMPLATE_CSS}</style></head>\n`
    + `<body>\n${body}\n<script>${SCRIPT}</script></body></html>\n`;
  return { id, lang: p.lang, settings: p.settings, body, html };
}
