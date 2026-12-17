// Renders a guide as one printable HTML page (print it to PDF from any
// browser). Values are escaped; Arabic is right to left. Each step has a
// picture slot naming the screen it shows and the provider's own help
// page, linked and not copied.
import { HOLDING_LINES, RENDER_LABELS } from "./guide-arabic";
import type { Guide, GuideRecord, GuideStep, Lang } from "./guide-types";

export type RenderedStep = {
  n: number; id: string; screen: string; text: string; source: string;
  /** The red box on the screen, when the step has a picture. */
  mark?: string;
};
/** The picture of a screen as a data address; none when there is none. */
export type PictureLoader = (screen: string, mark?: string) =>
  string | undefined;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;")
  .replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function fill(t: string, g: Guide, lang: Lang, d: string, r?: GuideRecord) {
  const root = g.root[lang];
  return t.replace(/\{domain\}/g, d)
    .replace(/\{type\}/g, r?.type ?? "").replace(/\{value\}/g, r?.value ?? "")
    .replace(/\{ttl\}/g, String(r?.ttl ?? ""))
    .replace(/\{field\}/g, r ? g.fields?.[r.type][lang] ?? "Value" : "")
    .replace(/\{name\}/g, r ? (r.name === "@" ? root : r.name) : "");
}

/** The steps in order; a per-record step repeats for each record, and
 * a run of such steps is done for one record, then the next. */
export function expandSteps(
  g: Guide, d: string, rs: readonly GuideRecord[], lang: Lang,
): RenderedStep[] {
  const out: RenderedStep[] = [];
  const add = (s: GuideStep, r?: GuideRecord) => {
    const t = r?.name === "@" && s.rootText ? s.rootText : s.text;
    const pic = s.pic ?? { screen: `${g.id}.${s.id}` };
    out.push({ n: out.length + 1, id: s.id, screen: pic.screen,
      text: fill(t[lang], g, lang, d, r),
      source: g.sources[s.source]?.url ?? "",
      ...(pic.mark ? { mark: pic.mark } : {}) });
  };
  for (let i = 0; i < g.steps.length; i++) {
    const s = g.steps[i] as GuideStep;
    if (!s.each) { add(s); continue; }
    let j = i;
    while (g.steps[j]?.each) j++;
    const run = g.steps.slice(i, j);
    rs.forEach((r, k) => run.forEach((x) => {
      if (!(x.after && k === 0)) add(x, r);
    }));
    i = j - 1;
  }
  return out;
}

const CSS = "body{font:16px/1.6 system-ui,sans-serif;max-width:46rem;"
  + "margin:2rem auto;padding:0 1rem}li{margin:0 0 1.5rem}"
  + ".slot{border:2px dashed #888;padding:1rem;margin:.5rem 0;color:#555}"
  + "figure{margin:.5rem 0}img{max-width:100%;border:1px solid #bbb}"
  + "@media print{li{break-inside:avoid}}";

/** `holding` adds the Arabic line that says the Arabic guide is being
 * prepared, above an English guide. */
export function renderGuide(
  g: Guide, domain: string, rs: readonly GuideRecord[], lang: Lang,
  holding = false, pictures?: PictureLoader,
) {
  const steps = expandSteps(g, domain, rs, lang);
  const L = RENDER_LABELS;
  const fig = (s: RenderedStep) => {
    const uri = pictures?.(s.screen, s.mark);
    const at = `data-screen="${esc(s.screen)}"`;
    if (uri) return `<figure ${at}><img src="${esc(uri)}" `
      + `alt="${esc(s.text)}"></figure>`;
    if (pictures) return "";
    return `<figure class="slot" ${at}>${L.slot[lang]}<br>`
      + `<a href="${esc(s.source)}">${L.help[lang]}</a></figure>`;
  };
  const li = steps.map((s) => `<li><p>${esc(s.text)}</p>${fig(s)}</li>`)
    .join("\n");
  const dir = lang === "ar" ? "rtl" : "ltr";
  const note = holding
    ? `<p lang="ar" dir="rtl">${HOLDING_LINES.guide.ar}</p>` : "";
  const html = `<!doctype html>\n<html lang="${lang}" dir="${dir}">`
    + `<head><meta charset="utf-8"><title>${L.title[lang]}</title>`
    + `<style>${CSS}</style></head><body>`
    + `<h1>${L.title[lang]}: ${esc(domain)}</h1>${note}`
    + `<p>${esc(g.provider[lang])}</p><ol>\n${li}\n</ol></body></html>\n`;
  return { html, steps, screens: [...new Set(steps.map((s) => s.screen))] };
}
