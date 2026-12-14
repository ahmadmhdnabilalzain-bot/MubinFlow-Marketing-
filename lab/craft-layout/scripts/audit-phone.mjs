// node scripts/audit-phone.mjs [--ar]: measures each beat at 375 wide.
import { createRequire } from 'node:module';
const require = createRequire('/opt/node-tools/');
const { chromium } = require('playwright');
const ar = process.argv.includes('--ar');
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 375, height: 812 },
  reducedMotion: 'reduce' });
await p.goto(`http://localhost:4801/2-beats.html${ar ? '?lang=ar' : ''}`,
  { waitUntil: 'networkidle' });
const rows = await p.evaluate(() => [...document.querySelectorAll('[data-beat]')]
  .map((s) => {
    const sr = s.getBoundingClientRect();
    const kids = [...s.querySelectorAll('h1,h2,h3,p,li,figure,.crop,.frame,a,\
.bt,.cmp-r,dt,blockquote')].filter((e) => e.offsetParent && !e.closest('.callout')
      && e.getBoundingClientRect().height > 8)
      .map((e) => e.getBoundingClientRect()).sort((a, c) => a.top - c.top);
    let gap = 0, bottom = sr.top + 0;
    const wrap = s.querySelector('.wrap,.hero-stage') || s;
    bottom = kids.length ? kids[0].top : 0;
    let last = bottom;
    kids.forEach((r) => { gap = Math.max(gap, r.top - last); last = Math.max(last, r.bottom); });
    const taps = [...s.querySelectorAll('a.btn,button')].map((e) =>
      e.getBoundingClientRect().height);
    return { beat: s.dataset.beat, h: Math.round(sr.height),
      gap: Math.round(gap), over: s.scrollWidth > 375,
      tap: taps.length ? Math.round(Math.min(...taps)) : '-' };
  }));
console.log(JSON.stringify({ docOverflow:
  await p.evaluate(() => document.documentElement.scrollWidth) }));
console.table(rows);
await b.close();
