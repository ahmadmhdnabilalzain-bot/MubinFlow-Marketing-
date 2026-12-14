// Close-up strip of one button: rest, hover, press, focus, disabled.
import { createRequire } from 'node:module';
import fs from 'node:fs';

const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:4711';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 3 });
const p = await ctx.newPage();
await p.goto(`${BASE}/index.html`);
await p.waitForFunction('window.__ready === true');
const btn = p.locator('.btn').first();
const box = await btn.boundingBox();
const clip = { x: box.x - 24, y: box.y - 20, width: box.width + 48,
  height: box.height + 44 };
fs.mkdirSync('shots/strip', { recursive: true });
const snap = (n) => p.screenshot({ clip, path: `shots/strip/${n}.png` });
await snap('1-rest');
await p.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.4);
await p.waitForTimeout(450); await snap('2-hover-left');
await p.mouse.move(box.x + box.width * 0.85, box.y + box.height * 0.5);
await p.waitForTimeout(150); await snap('3-hover-right');
await p.mouse.down(); await p.waitForTimeout(200); await snap('4-press');
await p.mouse.up(); await p.mouse.move(5, 5);
await p.keyboard.press('Tab'); await p.keyboard.press('Tab');
await p.waitForTimeout(300); await btn.focus(); await snap('5-focus');
await b.close();
