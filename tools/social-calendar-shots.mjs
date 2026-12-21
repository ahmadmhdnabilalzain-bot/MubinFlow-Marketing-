#!/usr/bin/env node
// Screenshots of the client's month page at 390 and 1440 px (LEDGER
// 4wm): the app is started on the run folder the dry run left, a
// client owner signs in from the development list, the page is shot.
//   node --import tsx tools/social-calendar-shots.mjs <run-folder>
//     <out-folder> [client person]
import fs from 'node:fs';
import path from 'node:path';
import { chromium, signInAs, startApp }
  from '../apps/web/tests/e2e/kit.ts';

const [folder, out, person = 'owner'] = process.argv.slice(2);
if (!folder || !out) throw new Error('give the run and out folders');
fs.mkdirSync(out, { recursive: true });
const app = await startApp(folder, 3177);
const browser = await chromium.launch();
try {
  for (const [name, width, height] of [['390', 390, 844],
    ['1440', 1440, 900]]) {
    const ctx = await browser.newContext({ viewport: { width, height },
      deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    await signInAs(page, app.url, person);
    await page.goto(`${app.url}/client/month/o1`);
    await page.waitForSelector('[data-testid=month]', { timeout: 120000 });
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: path.join(out,
      `month-${name}.png`), fullPage: false });
    await page.screenshot({ path: path.join(out,
      `month-${name}-full.png`), fullPage: true });
    const facts = await page.evaluate(() => ({
      pieces: document.querySelectorAll('[data-testid=month-piece]').length,
      approve: document.querySelectorAll('[data-testid=approve-piece]')
        .length,
      hashtags: document.querySelectorAll('[data-testid=hashtags]').length,
      videos: document.querySelectorAll('video').length,
      images: document.querySelectorAll('img').length,
      overflowX: document.documentElement.scrollWidth
        > document.documentElement.clientWidth,
      calendar: !!document.querySelector('[data-testid=month-calendar]'),
      firstSlot: document.querySelector('[data-testid=slot]')?.textContent,
      broken: [...document.images].filter((i) => !i.naturalWidth).length }));
    console.log(name, JSON.stringify(facts));
    await ctx.close();
  }
} finally { await browser.close(); app.stop(); }
