// node wide.cjs <site dir> <width> <page>...: what sticks out sideways at
// one screen width.
const { chromium } = require('playwright');
const { serve } = require('./serve.cjs');
const offscreen = require('./offscreen.cjs');

const [, , dir, width, ...pages] = process.argv;

(async () => {
  const site = await serve(dir);
  const browser = await chromium.launch();
  for (const p of pages) {
    const page = await browser.newPage({
      viewport: { width: Number(width), height: 800 },
    });
    await page.goto(`${site.url}/${p}`);
    await page.waitForTimeout(500);
    const found = await page.evaluate(offscreen, 12);
    console.log(p, JSON.stringify(found, null, 1));
  }
  await browser.close();
  site.close();
})();
