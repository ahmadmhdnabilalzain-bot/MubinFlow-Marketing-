// Streaming filmstrip: four phone frames at real speed, stitched.
import { chromium, open } from './lib.mjs';

const OUT = new URL('../shots/', import.meta.url).pathname;
const TIMES = [300, 900, 1700, 3200]; // ms after open: thinking .. cards

const browser = await chromium.launch();
const { ctx, page } = await open(browser, 'phone', { speed: 1 });
await page.click('#begin');
const frames = [];
let at = 0;
for (const t of TIMES) {
  await page.waitForTimeout(t - at);
  at = t;
  frames.push((await page.screenshot()).toString('base64'));
}
await ctx.close();
const sheet = await browser.newPage({ viewport: { width: 1560, height: 832 } });
await sheet.setContent(`<body style="margin:0;background:#bbb;display:flex;
  gap:10px;padding:10px">${frames.map((f) =>
  `<img src="data:image/png;base64,${f}" width=375>`).join('')}</body>`);
await sheet.screenshot({ path: `${OUT}filmstrip-stream-phone.png` });
await browser.close();
console.log('filmstrip written');
