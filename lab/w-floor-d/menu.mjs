#!/usr/bin/env node
// Opens the phone menu of one page and notes how and what it holds.
//   node lab/w-floor-d/menu.mjs <url> <outdir>
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire('/opt/node-tools/');
const { chromium, devices } = require('playwright');
const [url, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const SEL = ['[aria-label*="menu" i]', '[aria-label*="navigation" i]',
  'button[aria-expanded]', '[class*="burger" i]', '[class*="hamburger" i]',
  '[class*="menu-toggle" i]', '[class*="nav-toggle" i]',
  '[class*="menu-btn" i]', '[class*="menuButton" i]',
  'button:has-text("Menu")', 'a:has-text("Menu")', '[id*="menu" i] button'];
const browser = await chromium.launch();
const ctx = await browser.newContext({ ...devices['iPhone 13'] });
const page = await ctx.newPage();
await page.goto(url, { waitUntil: 'load', timeout: 45000 }).catch(() => 0);
await page.waitForTimeout(2500);
for (const t of ['Accept all', 'Accept', 'I understand', 'Allow all',
  'Reject all', 'Close', 'OK']) {
  const b = page.getByRole('button', { name: t, exact: false }).first();
  if (await b.count().catch(() => 0)) {
    await b.click({ timeout: 1500 }).catch(() => 0); break; }
}
await page.waitForTimeout(800);
let res = { opened: false, tried: [] };
for (const s of SEL) {
  const els = page.locator(s);
  const n = Math.min(await els.count(), 4);
  for (let i = 0; i < n; i++) {
    const el = els.nth(i);
    const box = await el.boundingBox().catch(() => null);
    if (!box || box.y > 160 || box.width < 14) continue;
    const before = await page.evaluate(() => document.body.innerText.length);
    try { await el.click({ timeout: 2500 }); } catch { continue; }
    await page.waitForTimeout(1200);
    const info = await page.evaluate(() => {
      const vis = (a) => a.offsetWidth > 0 && a.offsetHeight > 0
        && a.getBoundingClientRect().top < innerHeight;
      return { links: [...document.querySelectorAll('a')].filter(vis)
        .map((a) => a.innerText.trim().split('\n')[0].slice(0, 26))
        .filter(Boolean).slice(0, 18), len: document.body.innerText.length };
    });
    res = { opened: true, selector: s, links: info.links,
      textGrew: info.len - before };
    await page.screenshot({ path: `${out}/phone-menu2.png` });
    break;
  }
  if (res.opened) break;
}
await browser.close();
fs.writeFileSync(`${out}/menu.json`, JSON.stringify(res, null, 1));
console.log(url, res.opened ? 'OPENED ' + res.selector : 'no menu found');
