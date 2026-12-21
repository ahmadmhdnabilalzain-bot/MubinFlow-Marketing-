// Measures the assembled page in headless Chromium (R2 live proof) at
// 390 and 1440 px: console errors, blocks mounted, frames painted,
// reduced-motion and no-script reads, and the gzip weight. It states
// numbers only; no look is judged here (4tr).
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';

const TYPES = { '.html': 'text/html', '.js': 'text/javascript',
  '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml',
  '.txt': 'text/plain', '.xml': 'application/xml' };
// counts the draw calls and the animation frames that drew (as R1 did)
const COUNT = `(() => { let d = 0, f = 0; const st = [];
  const hit = (p, ns) => { for (const n of ns) { const o = p?.[n];
    if (typeof o !== 'function') continue;
    p[n] = function (...a) { d++; return o.apply(this, a); }; } };
  const GL = ['drawArrays','drawElements','drawArraysInstanced',
    'drawElementsInstanced'];
  hit(WebGL2RenderingContext.prototype, GL);
  hit(WebGLRenderingContext.prototype, GL);
  hit(CanvasRenderingContext2D.prototype, ['fillRect','drawImage','fill',
    'stroke','fillText','putImageData']);
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => raf((t) => { const b = d; cb(t);
    if (d > b) { f++; st.push(performance.now()); } });
  window.__draw = () => ({ draws: d, frames: f,
    last: st.filter((t) => t > performance.now() - 1000).length }); })();`;

function serve(dir) {
  const s = http.createServer((q, r) => {
    const p = decodeURIComponent((q.url ?? '/').split('?')[0]);
    // the build holds no favicon (the layer's concern): answered empty
    if (p === '/favicon.ico') return r.writeHead(204).end();
    const f = path.join(dir, p.endsWith('/') ? `${p}index.html` : p);
    if (!f.startsWith(dir) || !fs.existsSync(f) || !fs.statSync(f).isFile()) {
      return r.writeHead(404).end();
    }
    r.writeHead(200, { 'content-type': TYPES[path.extname(f)]
      ?? 'application/octet-stream' }).end(fs.readFileSync(f));
  });
  return new Promise((ok) => s.listen(0, '127.0.0.1', () => ok(s)));
}

const gz = (f) => zlib.gzipSync(fs.readFileSync(f)).length;
const filesOf = (d) => fs.readdirSync(d, { recursive: true })
  .filter((f) => fs.statSync(path.join(d, f)).isFile());

/** What each mount shows as text and size, read in the page. */
const READ = () => [...document.querySelectorAll('[data-mf-block]')]
  .map((e) => { const r = e.getBoundingClientRect();
    const t = (e.innerText || '').trim();
    const s = getComputedStyle(e);
    return { id: e.dataset.mfBlock, state: e.dataset.mfState ?? null,
      why: e.dataset.mfWhy ?? null, text: t.length, h: Math.round(r.height),
      w: Math.round(r.width), shown: s.visibility === 'visible'
        && s.display !== 'none' && Number(s.opacity) > 0,
      canvases: e.querySelectorAll('canvas').length,
      data: { ...e.dataset, hls: e.querySelector('.mf-hls')?.dataset.state,
        video: (v => v ? `${v.readyState}/${v.paused ? 'paused' : 'playing'}/`
          + `${v.currentTime.toFixed(2)}s` : null)(e.querySelector('video')) },
    }; });

export async function measure(dir, shots, say, opts = {}) {
  const req = createRequire(path.resolve('packages/site-runtime/package.json'));
  const { chromium } = req('playwright-core');
  const { findChromium } = await import(
    '../../../packages/site-look/src/chromium.ts');
  fs.mkdirSync(shots, { recursive: true });
  const srv = await serve(dir);
  const base = `http://127.0.0.1:${srv.address().port}/`;
  const browser = await chromium.launch({ executablePath: await findChromium(),
    args: ['--use-gl=angle', '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const rows = [];
  for (const w of [390, 1440]) {
    for (const mode of ['normal', 'reduced-motion', 'no-script']) {
      const ctx = await browser.newContext({ viewport: { width: w,
        height: 900 }, javaScriptEnabled: mode !== 'no-script',
      reducedMotion: mode === 'reduced-motion' ? 'reduce' : 'no-preference' });
      const page = await ctx.newPage();
      const errs = [];
      page.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
      page.on('pageerror', (e) => errs.push(String(e)));
      page.on('response', (r) => r.status() >= 400 && errs.push(
        `${r.status()} ${r.url().replace(/^https?:\/\/[^/]+/, '')}`));
      if (mode !== 'no-script') await page.addInitScript(COUNT);
      await page.goto(base, { waitUntil: 'load' });
      if (mode !== 'no-script') {
        await page.waitForFunction(() => window.__mf?.done, null,
          { timeout: 20000 }).catch(() => {});
        await page.waitForTimeout(1500);
      }
      const seen = opts.visit && mode !== 'no-script'
        ? await visit(page) : null;
      const mounts = await page.evaluate(READ);
      const stats = mode === 'no-script' ? null : await page.evaluate(
        () => ({ ...window.__draw(), mf: window.__mf }));
      await page.screenshot({ path: path.join(shots,
        `${w}-${mode}.png`), fullPage: true });
      rows.push({ w, mode, errs, mounts, stats, seen });
      await ctx.close();
    }
  }
  await browser.close();
  srv.close();
  report(rows, dir, say);
}

/** Brings each mount into view in turn and reads what it draws then:
 * a block that draws only while seen is measured while it is seen. */
async function visit(page) {
  const out = [];
  const n = await page.evaluate(() =>
    document.querySelectorAll('[data-mf-block]').length);
  for (let i = 0; i < n; i += 1) {
    await page.evaluate((k) => {
      const e = document.querySelectorAll('[data-mf-block]')[k];
      e.scrollIntoView({ block: 'center' });
      window.__before = window.__draw().draws;
    }, i);
    await page.waitForTimeout(1800);
    const moved = await scrolled(page, i);
    out.push(await page.evaluate((k) => {
      const e = document.querySelectorAll('[data-mf-block]')[k];
      const v = e.querySelector('video');
      const d = window.__draw();
      return { id: e.dataset.mfBlock, draws: d.draws - window.__before,
        lastSecond: d.last, progress: e.dataset.explodeProgress ?? null,
        video: v ? `${v.readyState}/${v.paused ? 'paused' : 'playing'}/`
          + `${v.currentTime.toFixed(2)}s` : null,
        hls: e.querySelector('.mf-hls')?.dataset.state ?? null };
    }, i).then((r) => ({ ...r, moved })));
  }
  return out;
}

/** A pinned block's progress at three places down its section. */
async function scrolled(page, i) {
  const at = (k) => document.querySelectorAll('[data-mf-block]')[k]
    .dataset.explodeProgress ?? null;
  if (await page.evaluate(at, i) === null) return null;
  const top = await page.evaluate((k) => {
    const e = document.querySelectorAll('[data-mf-block]')[k];
    return Math.round(scrollY + e.parentElement.getBoundingClientRect().top);
  }, i);
  const got = [];
  for (const y of [0, 900, 1800]) {
    await page.evaluate((v) => window.scrollTo(0, v), top + y);
    await page.waitForTimeout(600);
    got.push(await page.evaluate(at, i));
  }
  return got.join(' / ');
}

function report(rows, dir, say) {
  for (const r of rows) {
    say(`\n${r.w} px, ${r.mode}: console errors ${r.errs.length}${
      r.errs.length ? ` ${JSON.stringify(r.errs).slice(0, 300)}` : ''}`);
    if (r.stats) say(`  frames: draws ${r.stats.draws}, frames that drew `
      + `${r.stats.frames}, in the last second ${r.stats.last}; mounted `
      + `${r.stats.mf?.mounted}/${r.stats.mf?.total}, runtime says reduced=`
      + `${r.stats.mf?.reduced}`);
    for (const v of r.seen ?? []) say(`  in view: ${v.id}: draws ${
      v.draws}, frames in the last second ${v.lastSecond}${v.progress
      ? `, explode progress ${v.progress}, at 0, 900, 1800 px down: ${v.moved}`
      : ''}${v.video ? `, video ${v.video}` : ''}${v.hls ? `, film ${
        v.hls}` : ''}`);
    for (const m of r.mounts) say(`  ${m.id}: state ${m.state}, canvases `
      + `${m.canvases}, text ${m.text} chars, ${m.w}x${m.h}px, shown ${
        m.shown}${m.why ? `, why ${m.why}` : ''}${m.data && r.mode !==
        'no-script' ? `, data ${JSON.stringify(m.data)}` : ''}`);
  }
  const all = filesOf(dir);
  const total = all.reduce((n, f) => n + gz(path.join(dir, f)), 0);
  say(`\nweight (gzip, every file of the build): ${total} bytes `
    + `(${Math.round(total / 1024)} KiB) in ${all.length} files`);
  for (const f of all.filter((x) => /\.(html|js)$/.test(x))) {
    say(`  ${f}: ${fs.statSync(path.join(dir, f)).size} bytes, gzip ${gz(
      path.join(dir, f))}`);
  }
}
