// Measures the markup blocks of an assembled page in headless Chromium
// at 390 and 1440 px (R2B live proof): console errors, blocks mounted,
// what each shows, a real click on the controls, animations running or
// still, the fallback with script off, and the weight. Numbers only;
// no look is judged here (4tr).
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';

const TYPES = { '.html': 'text/html', '.js': 'text/javascript',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.mp4': 'video/mp4' };
function serve(dir) {
  const s = http.createServer((q, r) => {
    const p = decodeURIComponent((q.url ?? '/').split('?')[0]);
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

const SEL = '[data-mf-block],[data-mf-baked]:not([data-mf-block])';
const READ = (sel) => [...document.querySelectorAll(sel)]
  .map((e) => { const r = e.getBoundingClientRect();
    const live = [...e.children].filter((c) => !c.hasAttribute(
      'data-mf-fallback') && !c.hidden);
    const id = e.dataset.mfBlock ?? e.dataset.mfBaked;
    return { id, state: e.dataset.mfState ?? null,
      why: e.dataset.mfWhy ?? null, w: Math.round(r.width),
      h: Math.round(r.height), words: (e.innerText || '').trim().length,
      drawn: live.length, canvases: e.querySelectorAll('canvas').length,
      anims: e.getAnimations({ subtree: true }).length,
      video: [...e.querySelectorAll('video')].map((v) => ({
        paused: v.paused, t: Math.round(v.currentTime * 100) / 100,
        ready: v.readyState, h264: v.canPlayType(
          'video/mp4; codecs="avc1.42E01E"') || 'no', poster: !!v.poster,
        loaded: !!v.videoWidth })),
      imgs: [...e.querySelectorAll('img')].map((i) => ({
        ok: i.complete && i.naturalWidth > 0, w: i.naturalWidth })) }; });

/** Distinct colours in a 24x24 sample of each canvas: a drawn frame has
 * more than one; a blank one has one. */
const PIXELS = () => [...document.querySelectorAll('canvas')].map((c) => {
  const t = document.createElement('canvas');
  t.width = 24; t.height = 24;
  const x = t.getContext('2d', { willReadFrequently: true });
  x.drawImage(c, 0, 0, 24, 24);
  const d = x.getImageData(0, 0, 24, 24).data;
  const seen = new Set();
  for (let i = 0; i < d.length; i += 4) seen.add(`${d[i]},${d[i + 1]},${d[i
    + 2]}`);
  return { w: c.width, h: c.height, colours: seen.size };
});

const CLICKS = async (page) => {
  const out = {};
  const sw = page.locator('[role=switch]').first();
  if (await sw.count()) {
    const a = await sw.getAttribute('aria-checked');
    await sw.click();
    out.switch = `${a} -> ${await sw.getAttribute('aria-checked')}`;
  }
  const head = page.locator('.mu-acc-head').nth(1);
  if (await head.count()) {
    await head.click();
    out.accordion = `second item expanded ${await head.getAttribute(
      'aria-expanded')}`;
  }
  const open = page.locator('button.mu-btn[data-primary]').first();
  if (await open.count()) {
    await open.click();
    out.modal = `dialog open ${await page.locator('dialog.mu-modal')
      .evaluate((d) => d.open)}`;
    await page.keyboard.press('Escape');
  }
  return out;
};

export async function measure(dir, shots, say) {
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
  for (const w of [390, 1440]) {
    for (const mode of ['normal', 'reduced-motion', 'no-script']) {
      const ctx = await browser.newContext({ viewport: { width: w,
        height: 900 }, javaScriptEnabled: mode !== 'no-script',
      reducedMotion: mode === 'reduced-motion' ? 'reduce' : 'no-preference' });
      const page = await ctx.newPage();
      const errs = [];
      page.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
      page.on('pageerror', (e) => errs.push(String(e)));
      await page.goto(base, { waitUntil: 'load' });
      if (mode !== 'no-script') await page.waitForFunction(
        () => window.__mf?.done, null, { timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(800);
      const rows = await page.evaluate(READ, SEL);
      const mf = mode === 'no-script' ? null
        : await page.evaluate(() => window.__mf);
      const sheet = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth
          > document.documentElement.clientWidth }));
      await page.screenshot({ path: path.join(shots, `${w}-${mode}.png`),
        fullPage: true });
      const clicks = mode === 'normal' ? await CLICKS(page) : null;
      say(`\n${w} px, ${mode}: console errors ${errs.length}${errs.length
        ? ` ${JSON.stringify(errs).slice(0, 300)}` : ''}, sideways `
        + `overflow ${sheet.overflow}${mf ? `, mounted ${mf.mounted}/${
          mf.total}, runtime reduced=${mf.reduced}` : ''}`);
      for (const r of rows) say(`  ${r.id}: state ${r.state}, ${r.w}x${r.h}`
        + `px, words ${r.words}, drawn ${r.drawn}, canvases ${r.canvases}, `
        + `animations ${r.anims}${r.why ? `, why ${r.why}` : ''}${
          r.video.length ? `, video ${JSON.stringify(r.video)}` : ''}${
          r.imgs.length ? `, img ${JSON.stringify(r.imgs)}` : ''}`);
      if (clicks) for (const [k, v] of Object.entries(clicks)) say(
        `  click ${k}: ${v}`);
      if (mode === 'normal') {
        const px = await page.evaluate(PIXELS);
        for (const c of px) say(`  canvas ${c.w}x${c.h}: ${c.colours} `
          + 'distinct colours in a 24x24 sample (drawn when more than 1)');
      }
      await ctx.close();
    }
  }
  await browser.close();
  srv.close();
}
