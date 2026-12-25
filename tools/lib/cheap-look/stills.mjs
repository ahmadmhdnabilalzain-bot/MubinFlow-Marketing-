// What the reviewer of a built page is shown: the full page at desktop and
// phone, and two moments of movement a little apart while scrolling.
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { launchLook } from './page.mjs';

const shot = async (page, opts) => page.screenshot({ type: 'jpeg',
  quality: 70, ...opts });

export async function pageStills(file, { browser } = {}) {
  const own = browser ?? await launchLook();
  const url = pathToFileURL(path.resolve(file)).href;
  const out = [];
  try {
    for (const [view, width, height] of [['desktop', 1440, 900],
      ['phone', 390, 844]]) {
      const ctx = await own.newContext({ viewport: { width, height } });
      const page = await ctx.newPage();
      await page.goto(url, { waitUntil: 'load' });
      await page.waitForTimeout(800);
      const lang = await page.evaluate(() => document.documentElement.lang);
      out.push({ view, label: 'full page', name: `${view}.jpg`,
        bytes: await shot(page, { fullPage: true }) });
      if (view === 'desktop') {
        for (const [i, y] of [[1, 0.6], [2, 1.6]]) {
          await page.mouse.wheel(0, height * y);
          await page.waitForTimeout(350);
          out.push({ view: 'movement', label: `moment ${i} on scroll`,
            name: `movement-${i}.jpg`, bytes: await shot(page) });
        }
        if (/^ar/i.test(lang)) {
          out.push({ view: 'arabic', label: 'Arabic page', name:
            'arabic.jpg', bytes: await shot(page) });
        }
      }
      await ctx.close();
    }
    return out;
  } finally { if (!browser) await own.close(); }
}
