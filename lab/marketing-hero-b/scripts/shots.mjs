// Stills and videos. Needs playwright-core and a chromium binary:
//   CHROME=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome \
//   BASE=http://localhost:4291 node scripts/shots.mjs
import { chromium } from 'playwright-core';
import { mkdirSync, renameSync, readdirSync } from 'node:fs';

const BASE = process.env.BASE || 'http://localhost:4291';
const SIZES = [[320, 640], [375, 740], [414, 820], [768, 1024],
  [1024, 768], [1280, 800], [1440, 900], [1920, 1080]];
const ARGS = ['--no-sandbox', '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
mkdirSync('shots/video', { recursive: true });
const b = await chromium.launch({
  executablePath: process.env.CHROME, args: ARGS });

for (const lang of ['en', 'ar']) {
  for (const [w, h] of SIZES) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto(`${BASE}/${lang}/?mode=live`, { waitUntil: 'load' });
    await p.waitForTimeout(5000);
    await p.screenshot({ path: `shots/${lang}-${w}.jpg`,
      type: 'jpeg', quality: 82 });
    await p.close();
  }
}

for (const [w, h] of [[1440, 900], [375, 740]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h },
    recordVideo: { dir: 'shots/video', size: { width: w, height: h } } });
  const p = await ctx.newPage();
  await p.goto(`${BASE}/en/?mode=live`, { waitUntil: 'load' });
  await p.waitForTimeout(2500);
  await p.mouse.move(w * 0.6, h * 0.5);
  for (let i = 0; i < 46; i++) {
    await p.mouse.wheel(0, 120);
    await p.waitForTimeout(170);
  }
  await p.waitForTimeout(1200);
  await ctx.close();
  const f = readdirSync('shots/video').find((n) => n.endsWith('.webm')
    && !n.startsWith('motion'));
  renameSync(`shots/video/${f}`, `shots/video/motion-${w}.webm`);
}
await b.close();
