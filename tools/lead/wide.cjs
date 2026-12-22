// node wide.cjs <site dir> <width> <page>...: what sticks out sideways at
// one screen width.
const { chromium } = require('playwright');
const offscreen = require('./offscreen.cjs');

const [, , dir, width, ...pages] = process.argv;
const load = () => import('../lib/site-qa-serve.mjs');

(async () => {
  const site = await (await load()).serve(dir);
  const browser = await chromium.launch();
  for (const p of pages) {
    const page = await browser.newPage({
      viewport: { width: Number(width), height: 800 },
    });
    await page.goto(`${site.origin}/${p}`);
    await page.waitForTimeout(500);
    const found = await page.evaluate(offscreen, 12);
    console.log(p, JSON.stringify(found, null, 1));
  }
  await browser.close();
  site.close();
})();
