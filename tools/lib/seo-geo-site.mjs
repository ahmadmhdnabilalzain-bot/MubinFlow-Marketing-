// Loads a site for the SEO and GEO gates (LEDGER 4tc) into one shape,
// from a built folder (no network) or from a live URL (seo-geo-url.mjs).
//   { mode, origin, config, pages, notFound, files, statuses, probes }
// A page: { url, path, status, headers, html, p } with p from
// readSeoPage. `statuses` maps an absolute internal address to the
// status a visitor gets. Files: robots, sitemap, llms, llmsFull,
// redirects, headersFile (each a string or null).
import fs from 'node:fs';
import path from 'node:path';
import { readSeoPage } from './seo-geo-page.mjs';

export const SKIP = new Set(['node_modules', '.git']);

export function listFiles(root) {
  const out = [];
  const walk = (d, rel) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (SKIP.has(e.name)) continue;
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) walk(path.join(d, e.name), r);
      else out.push(r);
    }
  };
  walk(root, '');
  return out.sort();
}

/** The address the gates read a build under when its order names none
 * (a site handed over as a zip has no address yet): a reserved name that
 * resolves nowhere, used for reading only, never written to a file. */
export const NO_ADDRESS = 'https://address-not-given.invalid';

export const urlFor = (origin, rel) => `${origin}/${rel
  .replace(/(^|\/)index\.html?$/i, '$1')}`;

/** Makes a page record from served source. */
export function pageRecord(url, html, status = 200, headers = {}) {
  const p = readSeoPage(html);
  return { url, path: new URL(url).pathname, status, headers, html, p };
}

/** Redirect rules of a _redirects file: [{from, to, code}]. */
export function redirectRules(text) {
  return (text ?? '').split('\n').map((l) => l.trim().split(/\s+/))
    .filter((x) => x[0] && !x[0].startsWith('#') && x.length >= 2)
    .map(([from, to, code]) => ({ from, to, code: +(code ?? 301) }));
}

const known = (root, rel) => fs.existsSync(path.join(root, rel))
  && fs.statSync(path.join(root, rel)).isFile();

function dirStatus(root, redirects, origin, url) {
  let u;
  try { u = new URL(url); } catch { return 0; }
  if (u.origin !== origin) return 0;
  const p = decodeURIComponent(u.pathname);
  if (redirects.some((r) => r.from === p && r.code >= 300)) return 301;
  const rel = p.replace(/^\//, '');
  if (known(root, rel) && rel !== '') return 200;
  if (p.endsWith('/') && known(root, `${rel}index.html`)) return 200;
  if (!p.endsWith('/') && known(root, `${rel}/index.html`)) return 200;
  if (!/\.[a-z0-9]+$/i.test(rel) && known(root, `${rel}.html`)) return 200;
  return 404;
}

function readText(root, rel) {
  return known(root, rel) ? fs.readFileSync(path.join(root, rel), 'utf8')
    : null;
}

function guessOrigin(root, htmlFiles) {
  for (const f of htmlFiles) {
    const m = /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)/i
      .exec(fs.readFileSync(path.join(root, f), 'utf8'));
    if (m) { try { return new URL(m[1]).origin; } catch { /* next */ } }
  }
  return null;
}

/** Loads a built folder. `opts`: { origin, config }. */
export function loadDir(dir, opts = {}) {
  const root = path.resolve(dir);
  const all = listFiles(root);
  const htmlFiles = all.filter((f) => /\.html?$/i.test(f));
  const origin = (opts.origin ?? opts.config?.origin
    ?? guessOrigin(root, htmlFiles) ?? NO_ADDRESS).replace(/\/$/, '');
  const files = { robots: readText(root, 'robots.txt'),
    sitemap: readText(root, 'sitemap.xml'),
    llms: readText(root, 'llms.txt'),
    llmsFull: readText(root, 'llms-full.txt'),
    redirects: readText(root, '_redirects'),
    headersFile: readText(root, '_headers') };
  const rules = redirectRules(files.redirects);
  const pages = htmlFiles.filter((f) => !/(^|\/)404\.html$/i.test(f))
    .map((f) => pageRecord(urlFor(origin, f),
      fs.readFileSync(path.join(root, f), 'utf8')));
  const nf = readText(root, '404.html');
  const statuses = new Proxy({}, { get: (_, url) => typeof url === 'string'
    ? dirStatus(root, rules, origin, url) : undefined });
  return { mode: 'dir', origin, config: opts.config ?? {}, root, pages,
    notFound: nf === null ? null : pageRecord(`${origin}/404.html`, nf, 404),
    files, statuses, assets: new Set(all.map((f) => `/${f}`)),
    probes: {} };
}
