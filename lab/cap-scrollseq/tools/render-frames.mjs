// Render the film to PNG: node tools/render-frames.mjs <set> [--first N]
// Sets: desk (1440x900, 150), phone (450x900, 60). Output: raw/<set>/.
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const SETS = { desk: [150, 1440, 900], phone: [60, 450, 900] };
const BASE = process.env.BASE || 'http://127.0.0.1:4711';
const name = process.argv[2] || 'desk';
const only = process.argv.includes('--first')
  ? +process.argv[process.argv.indexOf('--first') + 1] : Infinity;
const [n, w, h] = SETS[name];

const browser = await chromium.launch({ args: [
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: w, height: h } });
page.on('pageerror', (e) => console.log('ERR', e.message));
await page.goto(`${BASE}/render.html`);
await page.waitForFunction('window.__ready === true', null,
  { timeout: 60000 });
const dir = `raw/${name}`;
fs.mkdirSync(dir, { recursive: true });
const t0 = Date.now();
for (let i = 0; i < Math.min(n, only); i++) {
  const url = await page.evaluate(([a, b, c, d]) =>
    window.__render(a, b, c, d), [i, n, w, h]);
  const file = `${dir}/f${String(i).padStart(3, '0')}.png`;
  fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
  if (i % 10 === 0) console.log(file, `${Date.now() - t0}ms`);
}
await browser.close();
