// Our finished site walked and recorded as the references were (LEDGER
// 5af), on our own machine: the main walk down and back, the menu, a
// page change, every control hovered, and a phone walk.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { serve } from './site-qa-serve.mjs';
import { cutInto, sheetsOf } from './sector-bar-sheets.mjs';

const DESK = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };
const PAUSE = 400;

async function scrollWalk(page) {
  const tall = await page.evaluate(() => document.documentElement
    .scrollHeight);
  const step = 160;
  for (let y = 0; y < tall; y += step) {
    await page.mouse.wheel(0, step);
    await page.mouse.move(300 + (y % 700), 300 + (y % 250));
    await page.waitForTimeout(120);
  }
  await page.evaluate(() => window.scrollTo({ top: 0,
    behavior: 'smooth' }));
  await page.waitForTimeout(PAUSE * 3);
}

const first = async (page, css) => {
  const el = page.locator(css).first();
  return (await el.count()) > 0 && el.isVisible() ? el : null;
};

async function hoverAll(page, css) {
  for (const el of (await page.locator(css).all()).slice(0, 14)) {
    if (!await el.isVisible()) continue;
    await el.hover({ timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(PAUSE);
  }
}

const WALKS = {
  main: async (page) => { await page.waitForTimeout(3000);
    await scrollWalk(page); },
  menu: async (page) => {
    const open = await first(page, '[aria-expanded], .menu, [aria-label*='
      + '"menu" i]');
    await open?.click({ timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(PAUSE * 3);
    await hoverAll(page, 'nav a, nav button');
  },
  change: async (page) => {
    const link = await first(page, 'a[href]:not([href^="#"]):not('
      + '[href^="http"]):not([href^="mailto"])');
    await link?.click({ timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(PAUSE * 6);
  },
  hovers: (page) => hoverAll(page, 'a, button, input, [role="button"]'),
  phone: async (page) => { await page.waitForTimeout(3000);
    await scrollWalk(page); },
};

async function record(browser, url, kind, out) {
  const size = kind === 'phone' ? PHONE : DESK;
  const ctx = await browser.newContext({ viewport: size,
    hasTouch: kind === 'phone', recordVideo: { dir: out, size } });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'load' });
  await WALKS[kind](page);
  const video = page.video();
  await ctx.close();
  const to = path.join(out, `rec-${kind}.webm`);
  fs.renameSync(await video.path(), to);
  return to;
}

/** Records every walk of the built folder and cuts them into sheets:
 * { kind: [files] }. */
export async function walkSite(dir) {
  const { chromium } = await import('playwright');
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'bar-walk-'));
  const site = await serve(dir);
  const browser = await chromium.launch();
  const got = {};
  try {
    for (const kind of Object.keys(WALKS)) {
      got[kind] = await record(browser, site.origin, kind, out);
    }
  } finally { await browser.close(); await site.close(); }
  return sheetsOf(cutInto(path.join(out, 'sheets'), got));
}
