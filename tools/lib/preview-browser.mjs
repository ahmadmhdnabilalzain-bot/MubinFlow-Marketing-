// The browser parts of a concept preview (LEDGER 4qe): the page served
// on this machine, the check that every family it sets loads (through
// `document.fonts`, so a default face is seen), and the desktop and
// phone captures through packages/web-capture, as the floor gate takes
// them. Run under `node --import tsx`. Nothing here leaves the machine.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css',
  '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif',
  '.svg': 'image/svg+xml' };
const here = new URL('../../', import.meta.url);

/** Serves a folder at 127.0.0.1 on a free port: { url, close }. */
export function serve(dir) {
  const root = path.resolve(dir);
  const server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const f = path.join(root, p.endsWith('/') ? `${p}index.html` : p);
    if (!f.startsWith(root) || !fs.existsSync(f)
      || fs.statSync(f).isDirectory()) {
      res.writeHead(404).end('not found');
      return;
    }
    res.writeHead(200, { 'content-type': MIME[path.extname(f)
      .toLowerCase()] ?? 'application/octet-stream' });
    res.end(fs.readFileSync(f));
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({
    url: `http://127.0.0.1:${server.address().port}/`,
    close: () => new Promise((r) => server.close(r)) })));
}

/** The Chromium this machine has (site-look's finder), or null. */
export async function findBrowser() {
  const { findChromium } = await import(new URL(
    'packages/site-look/src/index.ts', here).href);
  return findChromium();
}

/** The browser's own reading of the page: for each family, whether a
 * face of it loaded for the page's words, and whether any word used it. */
export async function probeFonts(url, families, opts = {}) {
  const executablePath = await (opts.find ?? findBrowser)();
  if (!executablePath) throw new Error('no Chromium found for the font '
    + 'probe (site-look findChromium)');
  const req = createRequire(new URL('packages/web-capture/package.json',
    here));
  const pw = await import(pathToFileURL(req.resolve(
    'playwright-core')).href);
  const chromium = pw.chromium ?? pw.default.chromium;
  const browser = await chromium.launch({ executablePath });
  try {
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: 'load' });
    const found = await page.evaluate(async (names) => {
      const text = document.body.innerText;
      const out = {};
      for (const n of names) {
        const got = await document.fonts.load(`16px "${n}"`, text);
        out[n] = { used: got.length > 0,
          loaded: got.length > 0 && got.every((f) => f.status === 'loaded') };
      }
      return out;
    }, families);
    return { families: found };
  } finally { await browser.close(); }
}

/** Captures the page at `url` (desktop and phone) into `out`; the
 * manifest's folder. Throws on a capture that did not succeed. */
export async function capturePreview(url, out) {
  const { capture } = await import(new URL(
    'packages/web-capture/src/index.ts', here).href);
  const r = await capture(url, { out, allowLocal: true, ignoreRobots: true });
  if (!r.ok) throw new Error(`capture of ${url}: ${r.status}: ${r.why}`);
  return out;
}
