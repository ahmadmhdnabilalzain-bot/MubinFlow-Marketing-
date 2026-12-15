// Renders public/pictures/camera-{desktop,phone}.jpg with the dev server
// running (vite --port 4711): node tools/picture.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:4711';
const SIZES = { desktop: [2160, 1350], phone: [900, 1948] };
const browser = await chromium.launch({ args: ['--use-angle=swiftshader',
  '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
page.on('pageerror', (e) => console.log('ERR', e.message));
await page.goto(`${BASE}/tools/picture.html`);
await page.waitForFunction('typeof window.render === "function"');
fs.mkdirSync('public/pictures', { recursive: true });
for (const [name, [w, h]] of Object.entries(SIZES)) {
  const url = await page.evaluate(([a, b]) => window.render(a, b), [w, h]);
  const file = `public/pictures/camera-${name}.jpg`;
  fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
  console.log(file, fs.statSync(file).size, `${w}x${h}`);
}
await browser.close();
