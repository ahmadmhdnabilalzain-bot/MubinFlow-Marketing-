// Renders a guide as one printable HTML page (print it to PDF from any
// browser). Values are escaped; Arabic is right to left. Each step has a
// picture slot naming the screen it shows and the provider's own help
// page, linked and not copied.
import type { Guide, GuideRecord, GuideStep, Lang } from "./guide-types";

export type RenderedStep = {
  n: number; id: string; screen: string; text: string; source: string;
};

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;")
  .replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function fill(t: string, g: Guide, lang: Lang, d: string, r?: GuideRecord) {
  const root = g.root[lang];
  return t.replace(/\{domain\}/g, d)
    .replace(/\{type\}/g, r?.type ?? "").replace(/\{value\}/g, r?.value ?? "")
    .replace(/\{ttl\}/g, String(r?.ttl ?? ""))
    .replace(/\{name\}/g, r ? (r.name === "@" ? root : r.name) : "");
}

/** The steps in order; a per-record step repeats for each record. */
export function expandSteps(
  g: Guide, d: string, rs: readonly GuideRecord[], lang: Lang,
): RenderedStep[] {
  const out: RenderedStep[] = [];
  const add = (s: GuideStep, r?: GuideRecord) => out.push({
    n: out.length + 1, id: s.id, screen: `${g.id}.${s.id}`,
    text: fill(s.text[lang], g, lang, d, r),
    source: g.sources[s.source]?.url ?? "" });
  for (const s of g.steps) {
    if (s.each) rs.forEach((r) => add(s, r)); else add(s);
  }
  return out;
}

const CSS = "body{font:16px/1.6 system-ui,sans-serif;max-width:46rem;"
  + "margin:2rem auto;padding:0 1rem}li{margin:0 0 1.5rem}"
  + ".slot{border:2px dashed #888;padding:1rem;margin:.5rem 0;color:#555}"
  + "@media print{li{break-inside:avoid}}";

const TITLE: Record<Lang, string> = {
  en: "Connect your domain: set-up guide",
  ar: "ربط النطاق: دليل الإعداد" };
const SLOT: Record<Lang, string> = { en: "Picture of this screen goes here",
  ar: "مكان صورة هذه الشاشة" };
const HELP: Record<Lang, string> = { en: "The provider's own help page",
  ar: "صفحة المساعدة لدى المزوّد" };

export function renderGuide(
  g: Guide, domain: string, rs: readonly GuideRecord[], lang: Lang,
) {
  const steps = expandSteps(g, domain, rs, lang);
  const li = steps.map((s) => `<li><p>${esc(s.text)}</p>`
    + `<figure class="slot" data-screen="${esc(s.screen)}">`
    + `${SLOT[lang]}<br><a href="${esc(s.source)}">${HELP[lang]}</a>`
    + "</figure></li>").join("\n");
  const dir = lang === "ar" ? "rtl" : "ltr";
  const html = `<!doctype html>\n<html lang="${lang}" dir="${dir}">`
    + `<head><meta charset="utf-8"><title>${TITLE[lang]}</title>`
    + `<style>${CSS}</style></head><body>`
    + `<h1>${TITLE[lang]}: ${esc(domain)}</h1>`
    + `<p>${esc(g.provider[lang])}</p><ol>\n${li}\n</ol></body></html>\n`;
  return { html, steps, screens: [...new Set(steps.map((s) => s.screen))] };
}
