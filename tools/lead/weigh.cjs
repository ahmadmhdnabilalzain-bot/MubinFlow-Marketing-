// node weigh.cjs <site dir> [page]: what a page downloads on arrival and
// after scrolling, desktop and phone, with the heaviest files.
const { chromium } = require('playwright');

const [, , dir, target = 'en/index.html'] = process.argv;
const load = () => import('../lib/site-qa-serve.mjs');
const total = (rows) => rows.reduce((sum, row) => sum + row[0], 0);
const kb = (bytes) => (bytes / 1e3) | 0;

async function weigh(browser, url, width, height) {
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  const seen = [];
  page.on('response', async (r) => {
    try {
      seen.push([(await r.body()).length, r.url().replace(/.*:\d+/, '')]);
    } catch { /* a response with no body weighs nothing */ }
  });
  await page.goto(url, { waitUntil: 'networkidle' });
  const first = total(seen);
  const full = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < full; y += 400) {
    await page.evaluate((top) => scrollTo(0, top), y);
    await page.waitForTimeout(60);
  }
  await page.waitForTimeout(800);
  seen.sort((a, b) => b[0] - a[0]);
  console.log(width, 'first', kb(first), 'KB all', kb(total(seen)), 'KB');
  console.log(seen.slice(0, 8).map((x) => `${kb(x[0])} ${x[1]}`).join('\n'));
}

(async () => {
  const site = await (await load()).serve(dir);
  const browser = await chromium.launch();
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    await weigh(browser, `${site.origin}/${target}`, w, h);
  }
  await browser.close();
  site.close();
})();
