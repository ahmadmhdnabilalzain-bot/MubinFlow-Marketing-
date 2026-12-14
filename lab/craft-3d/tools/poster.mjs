// Build-time posters: render the live scene to stills with real GPU or
// SwiftShader, then serve them as the LCP image and the fallback.
// node tools/poster.mjs   (dev server on 4701 must be running)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:4701';
const jobs = [
  { name: 'hero-desktop', w: 1600, h: 1000, tier: 'high' },
  { name: 'hero-phone', w: 780, h: 1688, tier: 'high' },
];
const b = await chromium.launch({ args: ['--use-angle=swiftshader',
  '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const j of jobs) {
  const p = await b.newPage({ viewport: { width: j.w, height: j.h } });
  await p.goto(`${BASE}/09-poster.html?bare=1&still=1&tier=${j.tier}`);
  await p.waitForFunction('window.__ready === true', null,
    { timeout: 90000 });
  await p.waitForTimeout(600);
  await p.screenshot({ path: `public/posters/${j.name}.jpg`,
    type: 'jpeg', quality: 86 });
  console.log('poster', j.name);
  await p.close();
}
await b.close();
