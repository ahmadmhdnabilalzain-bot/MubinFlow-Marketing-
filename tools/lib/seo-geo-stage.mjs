// Stages the mubinflow.ae build for the SEO and GEO gates (LEDGER 4tc):
// the home pages the site-v2 renderer writes, plus its public folder
// (robots, sitemap, llms, pictures), in a new temp folder. No vite and
// no network: what a visitor is served is these files.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const here = path.dirname(new URL(import.meta.url).pathname);
export const SITE_V2 = path.resolve(here, '..', '..', 'site-v2');

function copy(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    const a = path.join(from, e.name);
    const b = path.join(to, e.name);
    if (e.isDirectory()) copy(a, b);
    else fs.copyFileSync(a, b);
  }
}

/** The site-v2 build as a folder; the caller removes it. */
export async function stageSiteV2(root = SITE_V2) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'site-v2-'));
  const mod = (f) => import(pathToFileURL(path.join(root, f)).href);
  const { page } = await mod('src/render/page.js');
  const { wrap } = await mod('src/render/wrap.js');
  const { en } = await mod('src/content/en.js');
  const { ar } = await mod('src/content/ar.js');
  copy(path.join(root, 'public'), dir);
  for (const t of [en, ar]) {
    fs.mkdirSync(path.join(dir, t.lang), { recursive: true });
    fs.writeFileSync(path.join(dir, t.lang, 'index.html'), wrap(page(t)));
  }
  // the same stub scripts/render.mjs writes at the root
  fs.writeFileSync(path.join(dir, 'index.html'), [
    '<!doctype html><meta charset="utf-8">',
    '<meta http-equiv="refresh" content="0; url=/en/">',
    '<link rel="canonical" href="https://mubinflow.ae/en/">'].join('\n'));
  return dir;
}
