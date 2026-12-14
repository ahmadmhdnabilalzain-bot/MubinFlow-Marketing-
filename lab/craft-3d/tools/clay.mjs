// Offline clay stills: node tools/clay.mjs (dev server on 4701 running).
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:4701';
const b = await chromium.launch({ args: ['--use-angle=swiftshader',
  '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (let i = 0; i < 6; i++) {
  const p = await b.newPage({ viewport: { width: 640, height: 640 },
    deviceScaleFactor: 1 });
  await p.goto(`${BASE}/clay-render.html?tier=high&obj=${i}`);
  await p.waitForFunction('window.__ready === true', null,
    { timeout: 60000 });
  await p.waitForTimeout(300);
  await p.screenshot({ path: `public/stills/clay-${i}.jpg`,
    type: 'jpeg', quality: 88 });
  await p.close();
  console.log('clay', i);
}
await b.close();
