// Shots and checks. Usage: node tools/shoot.mjs [base-url]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://127.0.0.1:4711';
const out = new URL('../shots/', import.meta.url).pathname;
mkdirSync(out, { recursive: true });
const args = ['--use-gl=swiftshader', '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist'];
const wait = (p, ms) => p.waitForTimeout(ms);

async function open(browser, q, vp, ctx = {}) {
  const c = await browser.newContext({ viewport: vp, deviceScaleFactor: 1,
    ...ctx });
  const p = await c.newPage();
  p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await p.goto(`${base}/?${q}`);
  await wait(p, 2500);
  return p;
}

async function stills(b, eng, tag, vp, ctx) {
  const p = await open(b, `engine=${eng}`, vp, ctx);
  await p.screenshot({ path: `${out}${eng}-${tag}-top.png` });
  await p.evaluate(() => window.scrollTo(0, 1100)); await wait(p, 1200);
  await p.screenshot({ path: `${out}${eng}-${tag}-grid.png` });
  await p.close();
}

async function film(b, eng) {
  const p = await open(b, `engine=${eng}`, { width: 1440, height: 900 });
  await p.evaluate(() => window.scrollTo(0, 700)); await wait(p, 800);
  for (let i = 0; i < 4; i++) {
    await p.mouse.wheel(0, 260); await wait(p, 130);
    await p.screenshot({ path: `${out}${eng}-warp-${i}.png` });
  }
  await p.close();
}

async function ripple(b, eng) {
  const p = await open(b, `engine=${eng}`, { width: 1440, height: 900 });
  await p.locator('.tile').nth(2).evaluate((el) => window.__app.scroll
    .lenis.scrollTo(el, { immediate: true, offset: -120 }));
  await wait(p, 1200);
  const box = await p.locator('.tile').nth(2).boundingBox();
  await p.mouse.move(box.x + box.width * 0.4, box.y + box.height * 0.5);
  await wait(p, 120);
  await p.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
  await wait(p, 260);
  await p.screenshot({ path: `${out}${eng}-ripple.png` });
  await p.close();
}

async function hero(b, eng, tag, vp, ctx) {
  const p = await open(b, `engine=${eng}`, vp, ctx);
  await p.evaluate(() => window.scrollTo(0, 1000)); await wait(p, 1200);
  await p.locator('.tile').nth(2).click();
  for (const [i, ms] of [[0, 250], [1, 300], [2, 300], [3, 900]]) {
    await wait(p, ms);
    await p.screenshot({ path: `${out}${eng}-${tag}-hero-${i}.png` });
  }
  await p.mouse.move(vp.width * 0.8, vp.height * 0.3);
  await wait(p, 600);
  await p.screenshot({ path: `${out}${eng}-${tag}-hero-tilt.png` });
  await p.keyboard.press('Escape'); await wait(p, 1200);
  await p.screenshot({ path: `${out}${eng}-${tag}-hero-closed.png` });
  await p.close();
}

async function drift(b, eng) {
  const p = await open(b, `engine=${eng}`, { width: 1440, height: 900 });
  const res = await p.evaluate(async () => {
    let worst = 0, n = 0;
    const check = () => {
      const app = window.__app;
      app.tiles.forEach((t, i) => {
        const r = t.el.getBoundingClientRect(), l = app.lastRects[i];
        if (!l.visible) return;
        const dy = Math.abs((-(l.y) + innerHeight / 2 - l.h / 2) - r.top);
        worst = Math.max(worst, dy); n++;
      });
    };
    for (let i = 0; i < 90; i++) {
      window.__app.scroll.lenis.scrollTo(i % 2 ? 300 : 2600, { immediate: true });
      await new Promise((r) => requestAnimationFrame(() => {
        requestAnimationFrame(r); check();
      }));
    }
    return { worst, n };
  });
  console.log(eng, 'drift px (worst, samples):', res);
  await p.close();
}

const b = await chromium.launch({ args });
for (const eng of ['ogl', 'three']) {
  await stills(b, eng, 'd', { width: 1440, height: 900 });
  await stills(b, eng, 'p', { width: 375, height: 812 },
    { isMobile: true, hasTouch: true });
  await film(b, eng); await ripple(b, eng);
  await hero(b, eng, 'd', { width: 1440, height: 900 });
  await hero(b, eng, 'p', { width: 375, height: 812 },
    { isMobile: true, hasTouch: true });
  await drift(b, eng);
}
const p = await open(b, 'engine=ogl', { width: 1440, height: 900 },
  { reducedMotion: 'reduce' });
await p.screenshot({ path: `${out}reduced-d-top.png` });
await p.close();
const q = await open(b, 'gl=off', { width: 375, height: 812 });
await q.evaluate(() => window.scrollTo(0, 900)); await wait(q, 400);
await q.screenshot({ path: `${out}fallback-p-grid.png` });
await b.close();
