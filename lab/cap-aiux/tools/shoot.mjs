// Writes 1440x900 and 375x812 stills to shots/. Needs the dev server.
import { chromium, open, answer, settle as idle } from './lib.mjs';

const OUT = new URL('../shots/', import.meta.url).pathname;
const shot = (page, name) => page.screenshot({ path: `${OUT}${name}.png` });

async function journey(browser, size, lang, opts = {}) {
  const tag = `${size}-${lang}${opts.reduced ? '-reduced' : ''}`;
  const { ctx, page } = await open(browser, size, { lang, ...opts });
  await shot(page, `${tag}-1-closed`);
  await page.click('#begin');
  await idle(page);
  await shot(page, `${tag}-2-q1`);
  await answer(page, '.opt:not(.slot)', 0);
  await idle(page);
  await answer(page, '.opt:not(.slot)', 0);
  await idle(page);
  await shot(page, `${tag}-3-q3`);
  await answer(page, '.opt:not(.slot)', 1);
  await idle(page);
  await page.locator('.plan').scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  await shot(page, `${tag}-4a-plan`);
  await page.locator('.days').scrollIntoViewIfNeeded();
  await shot(page, `${tag}-4-plan-slots`);
  await answer(page, '.slot', 1);
  await idle(page);
  await shot(page, `${tag}-5-booked`);
  await ctx.close();
}

async function midStream(browser, size, lang) {
  const { ctx, page } = await open(browser, size, { lang, speed: 1 });
  await page.click('#begin');
  await page.waitForTimeout(1500);
  await shot(page, `${size}-${lang}-0-streaming`);
  await ctx.close();
}

const browser = await chromium.launch();
for (const size of ['desk', 'phone']) {
  for (const lang of ['en', 'ar']) {
    await midStream(browser, size, lang);
    await journey(browser, size, lang);
  }
  await journey(browser, size, 'en', { reduced: true });
}
await browser.close();
console.log('shots written to', OUT);
