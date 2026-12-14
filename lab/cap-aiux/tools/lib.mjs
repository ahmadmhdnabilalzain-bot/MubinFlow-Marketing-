// Shared helpers for the shoot and check scripts.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
export const { chromium } = require('playwright');
export const BASE = process.env.BASE || 'http://127.0.0.1:4731';

export const SIZES = {
  desk: { width: 1440, height: 900 },
  phone: { width: 375, height: 812 },
};

export async function open(browser, size, { lang = 'en', speed = 8,
  reduced = false, dpr = 1 } = {}) {
  const ctx = await browser.newContext({ viewport: SIZES[size],
    deviceScaleFactor: dpr, isMobile: size === 'phone',
    reducedMotion: reduced ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/?lang=${lang}&speed=${speed}`);
  return { ctx, page };
}

// Click the first enabled chip, then wait for the next chips or card.
export async function answer(page, selector, nth = 0) {
  const loc = page.locator(`${selector}:not([disabled])`).nth(nth);
  await loc.waitFor({ state: 'visible' });
  await loc.click();
}

export async function idle(page) {
  await page.waitForFunction(() =>
    !document.querySelector('.msg.bot[aria-busy]'), null, { timeout: 15000 });
}

// Wait for streaming to end and card entrance animations to settle.
export async function settle(page, ms = 650) {
  await idle(page);
  await page.waitForTimeout(ms);
}
