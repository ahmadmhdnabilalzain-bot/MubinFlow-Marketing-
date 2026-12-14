// Usage: node tools/shoot.mjs <page> [base]  e.g. analytics
// Writes shots/<page>-<name>.png at 1440x900 and 375x812.
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const root = process.env.PW_ROOT
  || execSync('npm root -g').toString().trim();
const { chromium } = createRequire(`${root}/`)('playwright');
import { mkdirSync } from 'node:fs';
import { steps } from './steps.mjs';

const page = process.argv[2];
const base = process.argv[3] || 'http://127.0.0.1:4711';
mkdirSync('shots', { recursive: true });
const sizes = { desk: [1440, 900], phone: [375, 812] };
const browser = await chromium.launch();
for (const [tag, [width, height]] of Object.entries(sizes)) {
  const ctx = await browser.newContext({
    viewport: { width, height }, deviceScaleFactor: 1,
    hasTouch: tag === 'phone', isMobile: tag === 'phone' });
  const p = await ctx.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await p.goto(`${base}/${page}.html`);
  await p.waitForTimeout(900);
  const shot = (n) => p.screenshot({
    path: `shots/${page}-${tag}-${n}.png`, fullPage: tag === 'phone' });
  await (steps[page] || (async () => {}))(p, shot, tag);
  if (errors.length) console.log(tag, 'ERRORS', errors);
  await ctx.close();
}
await browser.close();
