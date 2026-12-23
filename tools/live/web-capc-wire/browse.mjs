// Builds the two direct pages of the fx blocks (every block mounted as
// the maker would write it) and opens them in headless Chromium at 390
// and 1440 px: console errors, each mount's state, frames drawn, and
// the camera (it must stay shut until a real press). Numbers only; no
// look is judged here (4tr).
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { keep, launch } from '../../lib/web-browser-keep.mjs';
import { assemble } from '../../lib/web-assemble.mjs';
import { FILES, IDS, pageOf } from './mounts.mjs';

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAD'
  + 'UlEQVR4nGP4z8DwHwAFAAH/iZk9HQAAAABJRU5ErkJggg==', 'base64');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript',
  '.png': 'image/png' };
const COUNT = `(() => { let d = 0; const hit = (p, ns) => { for (const n of
  ns) { const o = p?.[n]; if (typeof o !== 'function') continue;
  p[n] = function (...a) { d++; return o.apply(this, a); }; } };
  hit(WebGL2RenderingContext.prototype, ['drawArrays', 'drawElements']);
  hit(CanvasRenderingContext2D.prototype, ['fillRect', 'drawImage',
    'fillText', 'putImageData', 'fill']);
  window.__draws = () => d; window.__cam = 0;
  const md = navigator.mediaDevices;
  if (md) md.getUserMedia = () => { window.__cam++;
    return Promise.reject(new DOMException('no camera', 'NotFoundError')); };
})();`;

/** The two pages, built into `root`; returns the folders. */
export async function build(root) {
  const dirs = [];
  for (const [n, chunk] of [IDS.slice(0, 6), IDS.slice(6, 12),
    IDS.slice(12)].entries()) {
    const dir = path.join(root, `page${n + 1}`);
    fs.mkdirSync(path.join(dir, 'media'), { recursive: true });
    for (const f of FILES) fs.writeFileSync(path.join(dir, f), PNG);
    const r = await assemble(pageOf(chunk), { dir, files: FILES });
    if (!r.ok) throw new Error(`assemble: ${r.faults.join(' | ')}`);
    fs.writeFileSync(path.join(dir, 'index.html'), r.html);
    dirs.push(dir);
  }
  return dirs;
}

function serve(dir) {
  const s = http.createServer((q, r) => {
    const p = decodeURIComponent((q.url ?? '/').split('?')[0]);
    const f = path.join(dir, p.endsWith('/') ? `${p}index.html` : p);
    if (!f.startsWith(dir) || !fs.existsSync(f) || !fs.statSync(f).isFile()) {
      return r.writeHead(p === '/favicon.ico' ? 204 : 404).end();
    }
    r.writeHead(200, { 'content-type': TYPES[path.extname(f)]
      ?? 'application/octet-stream' }).end(fs.readFileSync(f));
  });
  return new Promise((ok) => s.listen(0, '127.0.0.1', () => ok(s)));
}

const READ = () => [...document.querySelectorAll('[data-mf-block]')]
  .map((e) => ({ id: e.dataset.mfBlock, state: e.dataset.mfState,
    why: e.dataset.mfWhy ?? '', position: getComputedStyle(e).position,
    role: e.querySelector('canvas')?.getAttribute('role') ?? null,
    label: e.querySelector('canvas')?.getAttribute('aria-label') ?? null,
    canvases: e.querySelectorAll('canvas').length,
    text: (e.innerText || '').trim() }));

/** One row per page, width and mode; `cam` is the camera test. */
export async function browse(dirs, chromiumPath) {
  const req = createRequire(path.resolve('packages/site-runtime/package.json'));
  const { chromium } = req('playwright-core');
  const browser = await launch(chromium, { executablePath: chromiumPath,
    args: ['--use-gl=angle', '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const rows = [];
  for (const dir of dirs) {
    const srv = keep(await serve(dir));
    const base = `http://127.0.0.1:${srv.address().port}/`;
    for (const w of [390, 1440]) {
      for (const mode of ['normal', 'reduced', 'no-script']) {
        const ctx = await browser.newContext({ viewport: { width: w,
          height: 900 }, javaScriptEnabled: mode !== 'no-script',
        reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference' });
        const page = await ctx.newPage(), errs = [];
        page.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
        page.on('pageerror', (e) => errs.push(String(e)));
        if (mode !== 'no-script') await page.addInitScript(COUNT);
        await page.goto(base, { waitUntil: 'load' });
        if (mode !== 'no-script') {
          await page.waitForFunction(() => window.__mf?.done, null,
            { timeout: 20000 }).catch(() => {});
          await page.waitForTimeout(1200);
        }
        const mounts = await page.evaluate(READ);
        const draws = mode === 'no-script' ? 0
          : await page.evaluate(() => window.__draws());
        let cam = null;
        if (mode === 'normal' && mounts.some((m) => m.id === 'webcam-grid')) {
          const before = await page.evaluate(() => window.__cam);
          await page.click('.wcg button');
          await page.waitForTimeout(400);
          cam = { before, after: await page.evaluate(() => window.__cam) };
        }
        rows.push({ page: path.basename(dir), w, mode, errs, mounts, draws,
          cam });
        await ctx.close();
      }
    }
    srv.close();
  }
  await browser.close();
  return rows;
}

export const tmpRoot = () => fs.mkdtempSync(path.join(os.tmpdir(), 'fxw-'));
