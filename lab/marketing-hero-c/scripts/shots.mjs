// Stills + videos. Usage: node scripts/shots.mjs [stills|video|one]
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import { mkdirSync } from 'node:fs';

const BASE = process.env.BASE || 'http://127.0.0.1:4373';
const ARGS = ['--use-gl=angle', '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist',
  '--enable-webgl'];
const WIDTHS = [[320, 640], [375, 812], [414, 896], [768, 1024],
  [1024, 768], [1280, 800], [1440, 900], [1920, 1080]];
const mode = process.argv[2] || 'stills';
mkdirSync('shots', { recursive: true });

async function stills(b) {
  for (const lang of ['en', 'ar']) {
    for (const [w, h] of WIDTHS) {
      const ctx = await b.newContext({ viewport: { width: w, height: h },
        deviceScaleFactor: 1, isMobile: w < 800, hasTouch: w < 800 });
      const pg = await ctx.newPage();
      await pg.goto(`${BASE}/${lang}/?scene=force`);
      await pg.waitForFunction(() =>
        document.documentElement.classList.contains('live'),
      null, { timeout: 30000 }).catch(() => {});
      await pg.waitForTimeout(5500);
      await pg.screenshot({ path: `shots/${lang}-${w}.jpg`,
        type: 'jpeg', quality: 86 });
      await ctx.close();
    }
  }
}

async function video(b, w, h, lang, name) {
  const ctx = await b.newContext({ viewport: { width: w, height: h },
    recordVideo: { dir: 'shots/_v', size: { width: w, height: h } },
    isMobile: w < 800, hasTouch: w < 800 });
  const pg = await ctx.newPage();
  await pg.goto(`${BASE}/${lang}/?scene=force`);
  await pg.waitForTimeout(900);
  // Wall-clock scroll from a to b over ms, with a pointer sweep.
  const run = (a, z, ms) => pg.evaluate(([a, z, ms]) => new Promise((ok) => {
    const fr = document.querySelector('.frame');
    const tot = document.querySelector('.stage').offsetHeight
      - innerHeight;
    const t0 = performance.now();
    const ease = (k) => k * k * (3 - 2 * k);
    (function step(n) {
      const k = Math.min(1, (n - t0) / ms);
      scrollTo(0, tot * (a + (z - a) * ease(k)));
      fr.dispatchEvent(new PointerEvent('pointermove', { bubbles: true,
        clientX: innerWidth * (0.5 + 0.25 * Math.sin(k * 6)),
        clientY: innerHeight * (0.55 + 0.15 * Math.cos(k * 5)) }));
      if (k < 1) requestAnimationFrame(step); else ok();
    }(t0));
  }), [a, z, ms]);
  await run(0, 0.72, 4200);
  await pg.waitForTimeout(500);
  await pg.click('#btn-approve').catch(() => {});
  await pg.waitForTimeout(2200);
  await run(0.72, 1, 1800);
  await pg.waitForTimeout(300);
  const v = pg.video();
  await ctx.close();
  await v.saveAs(`shots/${name}.webm`);
}

const b = await chromium.launch({ args: ARGS });
if (mode === 'stills') await stills(b);
if (mode === 'video') {
  await video(b, 1440, 900, 'en', 'motion-1440');
  await video(b, 375, 812, 'en', 'motion-375');
  await video(b, 375, 812, 'ar', 'motion-375-ar');
}
if (mode === 'one') {
  const ctx = await b.newContext({ viewport: { width: +process.argv[3],
    height: +process.argv[4] },
    reducedMotion: process.env.RM ? 'reduce' : 'no-preference' });
  const pg = await ctx.newPage();
  pg.on('console', (m) => console.log('console:', m.text()));
  pg.on('pageerror', (e) => console.log('pageerror:', e.message));
  const sc = process.env.SCENE || 'force';
  await pg.goto(`${BASE}/${process.argv[5] || 'en'}/?scene=${sc}`);
  await pg.waitForTimeout(5500);
  const f = +(process.argv[7] || 0);
  if (f) {
    await pg.evaluate((k) => window.scrollTo(0,
      (document.querySelector('.stage').offsetHeight - innerHeight) * k), f);
    await pg.waitForTimeout(5500);
  }
  await pg.screenshot({ path: process.argv[6] || 'shots/_one.png',
    fullPage: !!process.env.FULL });
}
await b.close();
