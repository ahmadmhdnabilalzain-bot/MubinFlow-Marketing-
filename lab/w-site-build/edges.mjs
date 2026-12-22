// The left and right edge of the header, the content and the footer on
// every page: one of each, in both directions.
// usage: node lab/w-site-build/edges.mjs <build> [width]
import { chromium } from 'playwright';
import { serve } from '../../tools/lib/site-qa-serve.mjs';

const [build, width = '1440'] = process.argv.slice(2);
const PAGES = ['', 'insurance-brokers.html', 'marketing.html', 'about.html',
  'contact.html', 'privacy.html', 'terms.html'];
const site = await serve(build);
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: Number(width),
  height: 900 } });
for (const lang of ['en', 'ar']) {
  for (const p of PAGES) {
    await page.goto(`${site.origin}/${lang}/${p}`, { waitUntil: 'load' });
    const seen = await page.evaluate(() => {
      // the outer edges of what is drawn inside each region
      const edge = (root) => {
        const all = [...document.querySelectorAll(
          `${root} :is(h1,h2,p,li,a,form,.btn)`)]
          .filter((e) => !e.closest('figure,.ct-trap'))
          .map((e) => e.getBoundingClientRect())
          .filter((r) => r.width > 1 && r.height > 1);
        return [Math.round(Math.min(...all.map((r) => r.left))),
          Math.round(innerWidth - Math.max(...all.map((r) => r.right)))];
      };
      return { head: edge('header.top'), main: edge('main'),
        foot: edge('footer') };
    });
    console.log(lang, (p || 'home').padEnd(24), JSON.stringify(seen));
  }
}
await browser.close();
await site.close();
