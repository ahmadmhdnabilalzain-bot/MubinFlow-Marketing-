// Product UI as each reference publishes it: large pictures, video
// stills and UI renders on their own public product pages, cropped to
// the element itself. Public pages only, no sign-in, no bot-check
// workaround: a page that refuses is marked not seen. Pictures go to
// lab/w-app-design/ui/<id>/ (untracked, 4mg); candidates are then
// chosen by eye into ui-picks.json.
//   node lab/w-app-design/capture-ui.mjs [id ...]
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const { chromium } = createRequire(import.meta.url)('playwright');
const PAGES = {
  linear: ['https://linear.app', 'https://linear.app/pricing'],
  stripe: ['https://stripe.com/billing', 'https://stripe.com/payments',
    'https://stripe.com/invoicing'],
  notion: ['https://www.notion.com/product',
    'https://www.notion.com/product/ai'],
  vercel: ['https://vercel.com', 'https://vercel.com/templates'],
  mercury: ['https://mercury.com', 'https://mercury.com/pricing'],
  arc: ['https://arc.net'],
  framer: ['https://www.framer.com', 'https://www.framer.com/pricing'],
  feedbird: ['https://feedbird.com', 'https://feedbird.com/pricing'],
  '99dollarsocial': ['https://99dollarsocial.com'],
};
const only = process.argv.slice(2);
const out = path.resolve('lab/w-app-design/ui');
const b = await chromium.launch();
for (const [id, urls] of Object.entries(PAGES)) {
  if (only.length && !only.includes(id)) continue;
  const dir = path.join(out, id);
  fs.mkdirSync(dir, { recursive: true });
  const seen = new Set();
  let n = 0;
  for (const url of urls) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    p.setDefaultTimeout(30000);
    try {
      await p.goto(url, { waitUntil: 'load' });
      await p.waitForTimeout(2500);
      for (let y = 0; y < 14000; y += 700) {
        await p.evaluate((v) => scrollTo(0, v), y);
        await p.waitForTimeout(350);
      }
      const els = await p.$$('img, video, canvas, picture, svg');
      for (const el of els) {
        if (n >= 8) break;
        const bx = await el.boundingBox().catch(() => null);
        if (!bx || bx.width < 520 || bx.height < 300) continue;
        await el.scrollIntoViewIfNeeded().catch(() => null);
        await p.waitForTimeout(250);
        const buf = await el.screenshot().catch(() => null);
        if (!buf) continue;
        const h = crypto.createHash('sha256').update(buf).digest('hex');
        if (seen.has(h)) continue;
        seen.add(h);
        n += 1;
        fs.writeFileSync(path.join(dir,
          `${String(n).padStart(2, '0')}.png`), buf);
      }
      console.log(id, url, 'ok', n);
    } catch (e) {
      console.log(id, url, 'not seen:', String(e.message).split('\n')[0]);
    }
    await ctx.close();
  }
}
await b.close();
