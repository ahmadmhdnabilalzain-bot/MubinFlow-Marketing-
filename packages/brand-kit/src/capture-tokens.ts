// Capture a client's public page with our capture tool, then write
// its tokens. The page is loaded by the capture tool (robots.txt and
// one request a second per host are its rules). The address was typed
// by someone, so what is fetched here goes through web-read's guard:
// public addresses only, judged at every redirect and again when the
// connection is made; redirects, size and time are limited. Stylesheets
// are of the same origin, at most five.
import type * as WebRead from "@payroll/marketing-web-read";
import { siteTokens } from "./site-tokens";
import type { Group } from "./tokens";

export type CaptureFn = (url: string, o: { out?: string;
  phoneOnly?: boolean; allowLocal?: boolean }) => Promise<
  { ok: true; manifest: { brand: unknown; notes: string[] } }
  | { ok: false; why: string }>;
export type FetchText = (url: string) => Promise<string>;

const MAX_HTML = 2 * 1024 * 1024;
const MAX_CSS = 1024 * 1024;
const TIMEOUT_MS = 15_000;

type Page = { text: string; url: string; capped: boolean };
type Get = (url: string, maxBytes: number) => Promise<Page>;
export type CaptureOpts = { capture?: CaptureFn; fetchText?: FetchText;
  allowLocal?: boolean; gapMs?: number; send?: typeof fetch };

function guarded(web: typeof WebRead, o: CaptureOpts): Get {
  const local = o.allowLocal === true;
  const send = o.send ?? (local ? undefined : web.pinnedFetch());
  return async (url, maxBytes) => {
    const f = await web.safeFetch(url, { maxBytes, timeoutMs: TIMEOUT_MS,
      allowLocal: local, ...(send ? { send } : {}),
      ...(o.gapMs === undefined ? {} : { gapMs: o.gapMs }) });
    const ok = f.status >= 200 && f.status < 300;
    return { url: f.finalUrl, capped: f.capped,
      text: ok ? f.body.toString("utf8") : "" };
  };
}

/** The page's own styles, then its stylesheets; one too big is left out. */
async function styles(url: string, get: Get, notes: string[]) {
  const html = await get(url, MAX_HTML);
  const src = cssSources(html.text, html.url);
  const css = [...src.inline];
  for (const l of src.links) {
    const sheet = await get(l, MAX_CSS);
    if (sheet.capped) notes.push(`${l}: over ${MAX_CSS} bytes, left out`);
    else css.push(sheet.text);
  }
  return css;
}

/** Same-origin stylesheet links and inline style blocks of a page. */
export function cssSources(html: string, base: string): {
  inline: string[]; links: string[] } {
  const inline = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)]
    .map((m) => m[1]!);
  const links = [...html.matchAll(/<link[^>]+>/gi)].map((m) => m[0])
    .filter((t) => /rel=["']?stylesheet/i.test(t))
    .map((t) => /href=["']([^"']+)["']/i.exec(t)?.[1])
    .flatMap((h) => { try { return h ? [new URL(h, base)] : []; }
      catch { return []; } })
    .filter((u) => u.origin === new URL(base).origin)
    .map((u) => u.href);
  return { inline, links: links.slice(0, 5) };
}

export async function captureTokens(url: string, opts: CaptureOpts = {}):
  Promise<{ tokens: Group; notes: string[] }> {
  const web = await import("@payroll/marketing-web-read");
  // Refused here, before a browser or a connection is opened.
  await web.judge(url, opts.allowLocal === true);
  const capture = opts.capture ?? (await import(
    "@payroll/marketing-web-capture")).capture as unknown as CaptureFn;
  const get: Get = opts.fetchText
    ? async (u) => ({ url: u, capped: false, text: await opts.fetchText!(u) })
    : guarded(web, opts);
  const r = await capture(url, { phoneOnly: false,
    ...(opts.allowLocal ? { allowLocal: true } : {}) });
  if (!r.ok) throw new Error(`capture failed: ${r.why}`);
  const notes = [...r.manifest.notes];
  const css = await styles(url, get, notes);
  return { tokens: siteTokens(r.manifest.brand, css), notes };
}
