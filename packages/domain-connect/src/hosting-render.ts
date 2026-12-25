// The pages of the pack, A4, for print: a cover band, an "at a glance"
// table, numbered parts with tick boxes, warnings and copy-and-send
// messages. Everything the client typed is escaped.
import { BLANK } from "./hosting-common";
import { HOLDING_LINES } from "./guide-arabic";
import type { PictureLoader, RenderedStep } from "./guide-render";
import type { Lang } from "./guide-types";
import { PACK_LABELS as L } from "./hosting-labels";
import { PACK_CSS } from "./hosting-style";
import { waitFor, WAIT_SOURCE } from "./hosting-wait";
import type { PackInput, PackSection, PackStep } from "./hosting-types";

export type RenderArgs = {
  input: PackInput; lang: Lang; sections: readonly PackSection[];
  guideSteps: readonly RenderedStep[]; held: boolean; draft: boolean;
  pictures?: PictureLoader; font?: string;
};

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;")
  .replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Fills placeholders and keeps left-to-right values readable inside
 * Arabic. */
function fill(t: string, i: PackInput, lang: Lang): string {
  const v: Record<string, string> = { domain: i.domain, ip: i.ip ?? BLANK,
    company: i.company, zip: i.zip };
  const raw = t.replace(/\{(domain|ip|company|zip)\}/g,
    (_, k: string) => `\u0001${v[k]}\u0002`);
  if (lang === "en") return esc(raw.replace(/[\u0001\u0002]/g, ""));
  return isolate(raw.replace(/[\u0001\u0002]/g, ""));
}

/** Each run of Latin text (an address, a file, a button's name) reads
 * left to right inside the Arabic line. */
const LATIN = /[A-Za-z0-9@+][\x20-\x7E]*[A-Za-z0-9/+_&)]|[A-Za-z0-9@]/g;
const count = (s: string, c: string) => s.split(c).length - 1;

/** A closing bracket that opened outside the run stays outside it. */
const run = (s: string): string => s.endsWith(")")
  && count(s, ")") > count(s, "(") ? run(s.slice(0, -1)) : s;
export function isolate(text: string): string {
  let out = "";
  let at = 0;
  for (const m of text.matchAll(LATIN)) {
    const x = run(m[0]);
    out += `${esc(text.slice(at, m.index))}<bdi dir="ltr">${esc(x)}</bdi>`;
    at = m.index + x.length;
  }
  return out + esc(text.slice(at));
}

function picture(a: RenderArgs, screen: string, mark?: string) {
  const uri = a.pictures?.(screen, mark);
  return uri ? `<figure><img src="${esc(uri)}" alt=""></figure>` : "";
}

const li = (body: string, pic = "", box = true) => `<li>`
  + `<span${box ? " class=\"box\"" : ""}></span><p>${body}</p>${pic}</li>`;

/** Where the provider guide turns from opening to adding. */
const ADDING = /^(same-name|add-|host$)/;

function steps(a: RenderArgs, s: PackSection): string {
  if (s.guide) {
    // a picture is shown once: the second record would otherwise sit
    // beside a picture of the first record's type and name
    const seen = new Set<string>();
    const once = (x: RenderedStep) => {
      const k = `${x.screen} ${x.mark}`;
      if (seen.has(k)) return "";
      seen.add(k);
      return picture(a, x.screen, x.mark);
    };
    const cut = a.guideSteps.findIndex((x) => ADDING.test(x.id));
    const part = s.guide === "open" ? a.guideSteps.slice(0, cut)
      : a.guideSteps.slice(cut);
    return part.map((x) => li(a.lang === "en" ? esc(x.text)
      : isolate(x.text), once(x))).join("");
  }
  return s.steps.map((x: PackStep) => li(fill(x.text[a.lang], a.input,
    a.lang), x.pic ? picture(a, x.pic.screen, x.pic.mark) : "",
  !x.note && !s.plain)).join("");
}

function part(a: RenderArgs, s: PackSection, n: number): string {
  const warn = s.warn
    ? `<div class="warn">${fill(s.warn[a.lang], a.input, a.lang)}</div>` : "";
  const msg = s.message
    ? `<pre class="msg" dir="auto">${fill(s.message[a.lang], a.input,
      a.lang)}</pre>` : "";
  const long = s.guide || s.steps.length > 7 ? " class=\"long\"" : "";
  return `<section${long}><h2><span class="n">${n}</span>`
    + `${fill(s.title[a.lang], a.input, a.lang)}</h2>${warn}`
    + `<ol>${steps(a, s)}</ol>${msg}</section>`;
}

function glance(a: RenderArgs): string {
  const { input: given, lang } = a;
  // Pages adds its own records: no server address, no lines to add
  const { ip, ...rest } = given;
  const i: PackInput = given.files === "cloudflare-pages" ? rest
    : { ...rest, ip: ip ?? BLANK };
  const row = (k: string, v: string) =>
    `<tr><th>${esc(k)}</th><td><bdi>${esc(v)}</bdi></td></tr>`;
  const rows = [row(L.site[lang], i.domain),
    row(L.holder[lang], i.company), row(L.files[lang], i.zip),
    ...(i.ip ? [row(L.server[lang], i.ip)] : [])];
  const recs = i.ip ? `<h3>${L.lines[lang]}</h3><table class="rec"><tr>`
    + [L.type, L.name, L.value].map((t) => `<th>${t[lang]}</th>`).join("")
    + `</tr><tr><td>A</td><td>@</td><td><bdi>${esc(i.ip)}</bdi></td></tr>`
    + `<tr><td>CNAME</td><td>www</td><td><bdi>${esc(i.domain)}</bdi></td>`
    + "</tr></table>" : "";
  return `<table class="glance">${rows.join("")}</table>${recs}`;
}

export function renderPack(a: RenderArgs): string {
  const { input: i, lang } = a;
  const dir = lang === "ar" ? "rtl" : "ltr";
  const face = a.font ? "@font-face{font-family:PackArabic;src:url("
    + `${a.font}) format("woff2")}` : "";
  const holding = a.held
    ? `<p class="warn" lang="ar" dir="rtl">${HOLDING_LINES.guide.ar}</p>`
    : "";
  const stamp = a.draft ? `<div class="stamp">${L.draft[lang]}</div>` : "";
  const parts = a.sections.map((s, k) => part(a, s, k + 1)).join("\n");
  const src = [...new Set([...a.sections.flatMap((s) => s.sources),
    WAIT_SOURCE(i.company)])];
  return `<!doctype html>\n<html lang="${lang}" dir="${dir}"><head>`
    + `<meta charset="utf-8"><title>${L.title[lang]}: ${esc(i.domain)}`
    + `</title><style>${face}${PACK_CSS}</style></head><body>${stamp}`
    + `<header><p class="for">${L.for[lang]} <bdi>${esc(i.client)}</bdi></p>`
    + `<h1>${L.title[lang]}</h1><p class="dom"><bdi>${esc(i.domain)}</bdi>`
    + `</p></header>${holding}<p class="lead">${L.lead[lang]}</p>`
    + `<p class="time">${L.time[lang]} ${waitFor(i.company)[lang]}</p>`
    + `${glance(a)}${parts}<p class="done">${L.done[lang]}</p>`
    + `<footer><p>${L.sources[lang]}</p><ul dir="ltr">`
    + src.map((u) => `<li>${esc(u)}</li>`).join("")
    + "</ul></footer></body></html>\n";
}
