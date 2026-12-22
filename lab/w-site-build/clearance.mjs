// The scene's words against every screen, every few pixels of scroll:
// visible words and a screen must stay 24px apart, and no word may run
// off the side. Also the settled
// screen's share of the stage height.
// usage: node lab/w-site-build/clearance.mjs <build> [en|ar]
import { chromium } from 'playwright';
import { serve } from '../../tools/lib/site-qa-serve.mjs';

const [build, lang = 'en'] = process.argv.slice(2);
const SIZES = [[1024, 768], [1280, 800], [1440, 900], [1920, 1080]];

/** Smallest gap between a visible word block and a screen, in px. */
const gapsNow = () => {
  const seen = (e) => {
    for (let n = e; n; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (s.visibility === 'hidden' || Number(s.opacity) < 0.05) return false;
    }
    return true;
  };
  const inView = (r) => r.width && r.bottom > 0 && r.top < innerHeight
    && r.right > 0 && r.left < innerWidth;
  const rects = (q) => [...document.querySelectorAll(q)].filter(seen)
    .map((e) => e.getBoundingClientRect()).filter(inView);
  const words = rects('.sc-say > *');
  const screens = rects('.sc .st-card');
  let min = Infinity;
  for (const w of words) for (const s of screens) {
    min = Math.min(min, Math.max(s.left - w.right, w.left - s.right,
      s.top - w.bottom, w.top - s.bottom));
  }
  const off = words.some((w) => w.left < 0 || w.right > innerWidth);
  return { gap: min, off };
};

/** The first screen's share of the stage once it has arrived. */
const settled = () => {
  const card = document.querySelector('.sc-a .st-card');
  const r = card.getBoundingClientRect();
  const still = /^(none|matrix\(1, 0, 0, 1, 0, 0\))$/
    .test(getComputedStyle(card).transform);
  return still && r.top >= 0 && r.bottom <= innerHeight
    ? Math.round(100 * r.height / innerHeight) : 0;
};

const site = await serve(build);
const browser = await chromium.launch({ args: ['--no-sandbox'] });
for (const [width, height] of SIZES) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(`${site.origin}/${lang}/`, { waitUntil: 'networkidle' });
  // the floor reflection is slow to paint and moves no box
  await page.addStyleTag({ content:
    '.st-card{-webkit-box-reflect:unset!important}' });
  let tallest = 0;
  const total = await page.evaluate(() => document.querySelector('.st-what')
    .offsetTop);
  let worst = { gap: Infinity, y: 0 };
  let under = 0;
  let offScreen = 0;
  for (let y = 0; y <= total; y += 30) {
    await page.evaluate((to) => scrollTo(0, to), y);
    await page.waitForTimeout(30);
    const { gap, off } = await page.evaluate(gapsNow);
    if (off) offScreen += 1;
    if (gap < 24) under += 1;
    if (gap < worst.gap) worst = { gap: Math.round(gap), y };
    tallest = Math.max(tallest, await page.evaluate(settled));
  }
  console.log(JSON.stringify({ lang, width, height, framesUnder24: under,
    framesOffScreen: offScreen, worst, screenShare: tallest }));
  await page.close();
}
await browser.close();
await site.close();
