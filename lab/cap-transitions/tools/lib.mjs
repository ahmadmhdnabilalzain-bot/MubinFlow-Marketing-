// Shared Playwright helpers for the shoot scripts.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

export const SIZES = {
  desk: { width: 1440, height: 900 },
  phone: { width: 375, height: 812, isMobile: true, hasTouch: true },
};
export const OUT = new URL('../shots/', import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });

export async function launch() {
  return chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist',
      '--autoplay-policy=no-user-gesture-required'],
  });
}

/** New page; `slow` stretches every view transition to 3 s. */
export async function open(browser, size, opts = {}) {
  const ctx = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    isMobile: size.isMobile, hasTouch: size.hasTouch,
    reducedMotion: opts.reduced ? 'reduce' : 'no-preference',
  });
  if (opts.slow) {
    await ctx.addInitScript(() => {
      const s = document.createElement('style');
      s.textContent = '::view-transition-group(*),::view-transition-old(*),'
        + '::view-transition-new(*){animation-duration:3s!important;'
        + 'animation-delay:0s!important}';
      document.addEventListener('DOMContentLoaded',
        () => document.head.append(s));
    });
  }
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  return page;
}

export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Wait for the camera flight: it must start (settled false) and end. */
export async function settleCamera(page) {
  const flag = (v) => page.waitForFunction(
    (x) => document.querySelector('canvas')?.dataset.settled === x,
    v, { timeout: 45000, polling: 100 }).catch(() => {});
  await flag('false');
  await flag('true');
  await wait(700);
}
