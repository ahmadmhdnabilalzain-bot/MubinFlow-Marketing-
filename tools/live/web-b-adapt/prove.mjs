// Opens the built page of the live order in headless Chromium and reads
// what the two blocks did (numbers only; no look is judged, 4tr).
//   node tools/live/web-b-adapt/prove.mjs <build-dir>
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const dir = path.resolve(process.argv[2]);
const TYPE = { '.html': 'text/html', '.js': 'text/javascript',
  '.png': 'image/png', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => {
  const f = path.join(dir, decodeURIComponent(q.url.split('?')[0])
    .replace(/\/$/, '/index.html'));
  if (!fs.existsSync(f) || !fs.statSync(f).isFile()) { r.statusCode = 404;
    return r.end(); }
  r.setHeader('content-type', TYPE[path.extname(f)] ?? 'text/plain');
  setTimeout(() => r.end(fs.readFileSync(f)), 60);
}).listen(0);
const url = `http://127.0.0.1:${srv.address().port}/`;
const b = await chromium.launch();
for (const [name, opt] of [['normal', {}], ['reduced',
  { reducedMotion: 'reduce' }]]) {
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 },
    ...opt })).newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.goto(url);
  const seen = await p.evaluate(async () => {
    const t0 = performance.now(); let strip = false, max = 0;
    while (performance.now() - t0 < 7000) {
      const s = document.querySelector('.mf-loader');
      if (s) { strip = true; max = Math.max(max,
        document.querySelectorAll('.mf-loader').length); }
      if (document.documentElement.dataset.loader) break;
      await new Promise((r) => setTimeout(r, 40));
    }
    return { strip, loader: document.documentElement.dataset.loader ?? null,
      bodyVisible: getComputedStyle(document.body).visibility };
  });
  const states = await p.evaluate(() => Object.fromEntries(
    [...document.querySelectorAll('[data-mf-block]')].map((h) => [
      h.dataset.mfBlock, { state: h.dataset.mfState, why: h.dataset.mfWhy
        ?? '' }])));
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
  await p.waitForTimeout(300);
  const keys = await p.evaluate(() => {
    const h = document.querySelector('[data-mf-block="keys-scroll"]');
    const as = h ? h.getAnimations({ subtree: true }) : [];
    return { animations: as.length, timelines: [...new Set(as.map((a) =>
      a.timeline?.constructor?.name))], hostStyle: h?.getAttribute('style') };
  });
  say(name, { seen, states, keys, errors: errs });
}
function say(n, o) { console.log(`${n}: ${JSON.stringify(o)}`); }
await b.close(); srv.close();
