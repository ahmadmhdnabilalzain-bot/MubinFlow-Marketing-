// node shot.cjs <site dir> <out dir> <page>...: desktop and phone pictures,
// screen by screen, and what sticks out sideways.
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const offscreen = require('./offscreen.cjs');

const [, , dir, out, ...pages] = process.argv;
const SIZES = [['d', 1440, 900], ['m', 390, 844]];
const load = () => import('../lib/site-qa-serve.mjs');
// An address without its .html still finds the page.
const pageFile = (p) => (!fs.existsSync(path.join(dir, p))
  && fs.existsSync(path.join(dir, `${p}.html`)) ? `${p}.html` : p);

async function scroll(page, height) {
  for (let y = 0; y < height; y += 500) {
    await page.evaluate((top) => scrollTo(0, top), y);
    await page.waitForTimeout(60);
  }
}

async function shoot(browser, origin, p, [name, width, height]) {
  const context = await browser.newContext({
    viewport: { width, height }, isMobile: name === 'm',
  });
  const page = await context.newPage();
  await page.goto(`${origin}/${pageFile(p)}`, { waitUntil: 'load' });
  await page.waitForTimeout(800);
  console.log(p, name, JSON.stringify(await page.evaluate(offscreen, 14)));
  const full = await page.evaluate(
    () => document.documentElement.scrollHeight);
  await scroll(page, full);
  const key = `${p.replace(/\W/g, '_')}-${name}`;
  for (let i = 0, y = 0; y < full && i < 9; y += height, i += 1) {
    await page.evaluate((top) => scrollTo(0, top), y);
    await page.waitForTimeout(350);
    await page.screenshot({ path: `${out}/${key}-${i}.png` });
  }
  console.log(key, full);
  await context.close();
}

(async () => {
  const site = await (await load()).serve(dir);
  const browser = await chromium.launch();
  for (const p of pages) {
    for (const size of SIZES) await shoot(browser, site.origin, p, size);
  }
  await browser.close();
  site.close();
})();
