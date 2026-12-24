// `read`: plain fetch first; a thin page, or `render`, goes through
// Chromium. Then Readability and Markdown. PDFs go through pdfjs.
import { cacheGet, cachePut } from "./cache";
import { extract, type Extracted } from "./extract";
import { pdfText } from "./pdf";
import { render } from "./render";
import { shutOut } from "./deny";
import { robotsCheck } from "./robots";
import { UNREACHABLE } from "@payroll/marketing-site-look";
import { judge, Refusal, safeFetch } from "./safe";
import { DATA_NOTE, type ReadOptions, type ReadResult } from "./types";

const SHELL = /<noscript[^>]*>[^<]*(enable|requires?)[^<]*javascript/i;
const ROOT = /<div[^>]+id=["'](root|app|__next|__nuxt)["'][^>]*>\s*<\/div>/i;

const thin = (html: string, words: number) => words === 0
  || (words < 60 && /<script\b/i.test(html))
  || (words < 250 && (SHELL.test(html) || ROOT.test(html)));

function empty(url: string, o: Partial<ReadResult>): ReadResult {
  return { url, finalUrl: url, status: 0, title: "", byline: null,
    published: null, lang: null, markdown: "", links: [], images: [],
    meta: {}, rendered: false, fetchedAt: new Date().toISOString(),
    notes: [], ...o };
}

function clip(r: ReadResult, max: number | undefined): ReadResult {
  if (max === undefined || r.markdown.length <= max) return r;
  return { ...r, markdown: r.markdown.slice(0, max),
    notes: [...r.notes, `text cut at ${max} characters`] };
}

function fill(r: ReadResult, x: Extracted, rendered: boolean) {
  return { ...r, title: x.title, byline: x.byline,
    published: x.published, lang: x.lang, markdown: x.markdown,
    links: x.links, images: x.images, meta: x.meta, rendered };
}

async function pdf(url: string, f: { body: Buffer; status: number;
  finalUrl: string; notes: string[] }): Promise<ReadResult> {
  const p = await pdfText(f.body);
  return empty(url, { finalUrl: f.finalUrl, status: f.status,
    title: p.title, markdown: p.text,
    notes: [...f.notes, `PDF, ${p.pages} page(s)`] });
}

/** A markdown or plain-text page needs no article finding. */
function asText(base: ReadResult, text: string): ReadResult {
  const title = /^#\s+(.+)$/m.exec(text)?.[1]?.trim() ?? "";
  return { ...base, title, markdown: text.trim() };
}

async function once(url: string, o: ReadOptions): Promise<ReadResult> {
  const only = o.onlyMain ?? true;
  const f = await safeFetch(url, { ...(o.timeoutMs ? { timeoutMs:
    o.timeoutMs } : {}), ...(o.allowLocal ? { allowLocal: true } : {}),
  ...(o.gapMs !== undefined ? { gapMs: o.gapMs } : {}) });
  if (f.type.includes("pdf") || f.body.subarray(0, 5).toString()
    === "%PDF-") return pdf(url, f);
  const base = empty(url, { finalUrl: f.finalUrl, status: f.status,
    notes: [...f.notes] });
  if (f.status === 401 || f.status === 403) {
    base.notes.push(`sign-in wall: the page answered ${f.status}; write `
      + "\"not seen: behind a sign-in\" for this page");
    return base;
  }
  const html = f.body.toString("utf8");
  if (/^text\/(plain|markdown)/.test(f.type)) return asText(base, html);
  const x = extract(html, f.finalUrl, only);
  if (!o.render && !thin(html, x.words)) return fill(base, x, false);
  return viaBrowser(url, o, only, base, x);
}

async function viaBrowser(url: string, o: ReadOptions, only: boolean,
  base: ReadResult, plain: Extracted): Promise<ReadResult> {
  await judge(url, o.allowLocal === true);
  const r = await render(url, o).catch((e: Error) => {
    if (o.render) throw e;
    base.notes.push(`not rendered: ${e.message}`);
    return null;
  });
  if (r === null) return fill(base, plain, false);
  const shut = shutOut(r.finalUrl);
  if (shut !== null) throw new Refusal(shut);
  const out = { ...base, status: r.status, finalUrl: r.finalUrl,
    notes: [...base.notes, ...r.notes] };
  if (r.wall) return out;
  return fill(out, extract(r.html, r.finalUrl, only), true);
}

/** Reads one page into clean markdown. */
export async function read(url: string, o: ReadOptions = {}):
  Promise<ReadResult> {
  const shut = shutOut(url);
  if (shut !== null) throw new Refusal(shut);
  const key = `${url}|${o.render ? 1 : 0}|${o.onlyMain ?? true}|`
    + `${o.obeyRobots === true}`;
  const hit = await cacheGet(o.cacheDir, key);
  if (hit !== null) return clip({ ...hit, notes: [...hit.notes,
    "from today's cache"] }, o.maxChars);
  const notes: string[] = [];
  const so = { ...(o.allowLocal ? { allowLocal: true } : {}),
    ...(o.gapMs !== undefined ? { gapMs: o.gapMs } : {}) };
  const c = await robotsCheck(url, so);
  if (c.unreachable) throw new Refusal(UNREACHABLE);
  if (!c.ok && o.obeyRobots === true) {
    throw new Refusal("robots.txt disallows this page");
  }
  if (!c.ok) notes.push("robots disallows");
  const r = await once(url, o);
  r.notes.unshift(...notes, DATA_NOTE);
  await cachePut(o.cacheDir, key, r);
  return clip(r, o.maxChars);
}
