#!/usr/bin/env node
// Renders craft blocks and writes the pictures: node --import tsx
// tools/live/web-craft/shoot.mjs <out> [ids...]
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { build, serve } from './kit.mjs';
import { INNER } from './inner.mjs';
import { ACT } from './act.mjs';

const { findChromium } = await import(
  '../../../packages/site-look/src/chromium.ts');
const { chromium } = createRequire(path.resolve(
  'packages/site-runtime/package.json'))('playwright-core');
const [out, ...only] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: findChromium() });
const VIEWS = [['en', 1440, 'light'], ['ar', 768, 'dark'],
  ['ar', 390, 'light'], ['en', 390, 'dark']];

for (const id of only.length ? only : Object.keys(INNER)) {
  for (const [lang, width, tone] of VIEWS) {
    const b = await build(id, lang, tone);
    if (!b.r.ok) { console.log(id, b.r.faults); break; }
    const srv = await serve(b.dir, b.r.html);
    const ctx = await browser.newContext({ viewport: { width,
      height: width === 1440 ? 900 : 844 } });
    const pg = await ctx.newPage();
    const errs = [];
    pg.on('pageerror', (e) => errs.push(String(e)));
    pg.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
    await pg.goto(`http://127.0.0.1:${srv.address().port}/`);
    await pg.waitForFunction('window.__mf && window.__mf.done');
    await pg.waitForTimeout(500);
    if (width === 1440 || width === 390 && lang === 'ar') {
      await pg.screenshot({ path: `${out}/${id}-${lang}-${width}.png` });
    }
    if (ACT[id]) { await ACT[id](pg); await pg.waitForTimeout(900); }
    await pg.screenshot({ path: `${out}/${id}-${lang}-${width}-act.png` });
    const wide = await pg.evaluate(() => document.documentElement
      .scrollWidth > innerWidth);
    const state = await pg.locator('#blk').getAttribute('data-mf-state');
    if (wide || errs.length || state !== 'mounted') {
      console.log(id, lang, width, { wide, errs, state });
    }
    await ctx.close();
    srv.close();
  }
  console.log('shot', id);
}
await browser.close();
