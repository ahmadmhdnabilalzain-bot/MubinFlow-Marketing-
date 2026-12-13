// Capture a client's public page with our capture tool, then write
// its tokens. The page is loaded by the capture tool (robots.txt and
// one request a second per host are its rules); its stylesheets are
// fetched here the same way, same origin only, at most five.
import { siteTokens } from "./site-tokens";
import type { Group } from "./tokens";

export type CaptureFn = (url: string, o: { out?: string;
  phoneOnly?: boolean; allowLocal?: boolean }) => Promise<
  { ok: true; manifest: { brand: unknown; notes: string[] } }
  | { ok: false; why: string }>;
export type FetchText = (url: string) => Promise<string>;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function defaultFetch(url: string): Promise<string> {
  const r = await fetch(url, { headers: { "user-agent":
    "MubinFlow-brand-reader" } });
  return r.ok ? r.text() : "";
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

export async function captureTokens(url: string, opts: {
  capture?: CaptureFn; fetchText?: FetchText; allowLocal?: boolean;
  gapMs?: number } = {}): Promise<{ tokens: Group; notes: string[] }> {
  const capture = opts.capture ?? (await import(
    "@payroll/marketing-web-capture")).capture as unknown as CaptureFn;
  const get = opts.fetchText ?? defaultFetch;
  const r = await capture(url, { phoneOnly: false,
    ...(opts.allowLocal ? { allowLocal: true } : {}) });
  if (!r.ok) throw new Error(`capture failed: ${r.why}`);
  const html = await get(url);
  const src = cssSources(html, url);
  const css = [...src.inline];
  for (const l of src.links) {
    await sleep(opts.gapMs ?? 1000);
    css.push(await get(l));
  }
  return { tokens: siteTokens(r.manifest.brand, css),
    notes: r.manifest.notes };
}
