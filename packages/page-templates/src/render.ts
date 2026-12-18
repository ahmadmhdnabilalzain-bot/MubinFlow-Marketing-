import type { MarketingCopy, MarketingLang, MarketingTemplateFile,
  MarketingTemplateSettings } from "./types";
import { MARKETING_SAMPLES } from "./copy";
import { CSS_BASE } from "./css-base";
import { CSS_BLOCKS } from "./css-blocks";
import { CSS_APP } from "./css-app";
import { marketingPalette } from "./colour";
import { esc } from "./html";
import { MARKETING_HEADS } from "./copy-heads";
import { marketingBlockById, marketingTemplateById,
  marketingTemplateControls } from "./registry";
import { marketingNormalise } from "./schema";

export const MARKETING_TEMPLATE_CSS = CSS_BASE + CSS_BLOCKS + CSS_APP;

/** Reveal on scroll and the tab buttons; nothing else runs. */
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
x.setAttribute("aria-pressed",String(x===b))})})})})();`;

export interface MarketingRenderOptions {
  settings?: unknown;
  /** Words to replace; unknown keys throw. */
  copy?: Partial<MarketingCopy>;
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
    if (!(k in base)) throw new Error(`unknown copy field: ${k}`);
    (out as unknown as Record<string, unknown>)[k] = v;
  }
  return out;
}

const vars = (s: MarketingTemplateSettings): string => {
  const p = marketingPalette(s);
  return `--ink:${p.ink};--paper:${p.paper};--surface:${p.surface};`
    + `--accent:${p.accent};--accent-text:${p.accentText};`
    + `--on-accent:${p.onAccent};--r:${s["radius"]}px;`
    + `--d:${s["density"]};--m:${s["motion"]}`;
};

export function marketingTemplateRender(id: string,
  opts: MarketingRenderOptions = {}): MarketingRendered {
  const def = marketingTemplateById(id);
  const settings = marketingNormalise(marketingTemplateControls(id),
    opts.settings ?? {});
  const lang = settings["lang"] as MarketingLang;
  const t = copyFor(def.sample, lang, opts.copy);
  const heads = MARKETING_HEADS[def.sample]![lang];
  const inner = def.blocks.map((b) => marketingBlockById(b)
    .render({ s: settings, t, lang, h: heads })).join("\n");
  const dir = lang === "ar" ? "rtl" : "ltr";
  const dark = settings["dark"] === true ? " mt-dark" : "";
  const solo = def.blocks.length === 1 ? " mt-solo" : "";
  const serif = settings["display"] === "serif" ? " mt-serif" : "";
  const body = `<div class="mt${dark}${serif}${solo}" dir="${dir}" `
    + `lang="${lang}" `
    + `style="${vars(settings)}">\n${inner}\n</div>`;
  const html = `<!doctype html>\n<html lang="${lang}" dir="${dir}">\n`
    + `<head><meta charset="utf-8"><meta name="viewport" `
    + `content="width=device-width,initial-scale=1">\n`
    + `<title>${esc(t.brand)}</title>\n`
    + `<style>body{margin:0}${MARKETING_TEMPLATE_CSS}</style></head>\n`
    + `<body>\n${body}\n<script>${SCRIPT}</script></body></html>\n`;
  return { id, lang, settings, body, html };
}

const LICENCE = "CC0 1.0: made by MubinFlow, free to use, change and "
  + "ship, with or without credit.\n";

/** The files a download holds: the page, a README and the settings. */
export function marketingTemplateExport(id: string,
  opts: MarketingRenderOptions = {}): MarketingTemplateFile[] {
  const r = marketingTemplateRender(id, opts);
  const def = marketingTemplateById(id);
  const readme = `# ${def.name}\n\n${def.about}\n\nOpen index.html. `
    + `Settings used are in settings.json; change a value and render `
    + `again, or edit the CSS variables on the .mt element.\n`;
  return [{ path: "index.html", text: r.html },
    { path: "settings.json", text: `${JSON.stringify(r.settings, null,
      2)}\n` },
    { path: "README.md", text: readme },
    { path: "LICENCE.txt", text: LICENCE }];
}
