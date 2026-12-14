// Records a real session: cursor sweeps, then wheel scroll down and up.
// usage: node tools/video.mjs <url> <out-dir>
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const [url, dir] = process.argv.slice(2);
const browser = await chromium.launch({ args: [
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist'] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 },
  recordVideo: { dir, size: { width: 1280, height: 720 } } });
const page = await ctx.newPage();
await page.goto(url);
await page.waitForFunction('window.__ready === true', null,
  { timeout: 90000 });
await page.waitForTimeout(2500);
const path = [[200, 200], [640, 380], [1000, 300], [900, 560], [300, 600]];
for (const [x, y] of path) {
  await page.mouse.move(x, y, { steps: 18 });
  await page.waitForTimeout(500);
}
for (let i = 0; i < 12; i += 1) {
  await page.mouse.wheel(0, 260);
  await page.waitForTimeout(350);
}
await page.waitForTimeout(1500);
for (let i = 0; i < 12; i += 1) {
  await page.mouse.wheel(0, -260);
  await page.waitForTimeout(350);
}
await page.waitForTimeout(1500);
await ctx.close();
await browser.close();
