// 0 px horizontal overflow at 8 widths, both languages, 3 scroll spots.
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';

const BASE = process.env.BASE || 'http://127.0.0.1:4373';
const SIZES = [[320, 640], [375, 812], [414, 896], [768, 1024],
  [1024, 768], [1280, 800], [1440, 900], [1920, 1080]];
const b = await chromium.launch();
let bad = 0;
for (const lang of ['en', 'ar']) {
  for (const [w, h] of SIZES) {
    const pg = await (await b.newContext({ viewport: { width: w,
      height: h } })).newPage();
    await pg.goto(`${BASE}/${lang}/?scene=off`);
    await pg.waitForTimeout(500);
    const res = [];
    for (const f of [0, 0.5, 1]) {
      res.push(await pg.evaluate((k) => {
        scrollTo(0, (document.documentElement.scrollHeight
          - innerHeight) * k);
        const d = document.documentElement;
        return d.scrollWidth - d.clientWidth;
      }, f));
    }
    const ok = res.every((x) => x <= 0);
    if (!ok) bad++;
    console.log(lang, w, 'overflow px:', res.join(','), ok ? 'OK' : 'FAIL');
    await pg.close();
  }
}
await b.close();
process.exit(bad ? 1 : 0);
