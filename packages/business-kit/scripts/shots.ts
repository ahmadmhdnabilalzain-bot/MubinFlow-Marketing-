// Renders the digital card pages in Chromium at phone widths and files
// the screenshots: `tsx scripts/shots.ts <out dir>`.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";
import { cardPage } from "../src/card-page";
import { viewOf } from "../src/gate";
import { identity, sheet } from "../tests/fixtures";

const { chromium } = createRequire(import.meta.url)("playwright");
const out = process.argv[2];
if (!out) throw new Error("usage: shots <dir>");
mkdirSync(out, { recursive: true });
const en = viewOf(sheet, "en"), ar = viewOf(sheet, "ar");
const browser = await chromium.launch();
for (const v of [en, ar]) {
  const html = cardPage(identity, v, en, ar, 0);
  writeFileSync(join(out, `card-${v.lang}.html`), html);
  for (const w of [390, 430]) {
    const page = await browser.newPage({ viewport: { width: w, height:
      844 }, deviceScaleFactor: 2 });
    await page.setContent(html);
    await page.screenshot({ path: join(out, `card-${v.lang}-${w}.png`),
      fullPage: true });
    if (v.lang === "ar" && w === 390) {
      const order = await page.evaluate(() => {
        const b = document.querySelector("bdi")!;
        const t = b.firstChild as Text, xs: number[] = [];
        for (let i = 0; i < t.length; i++) {
          const r = document.createRange();
          r.setStart(t, i); r.setEnd(t, i + 1);
          xs.push(r.getBoundingClientRect().left);
        }
        return { text: t.data, ascending: xs.every((x, i) =>
          i === 0 || x >= xs[i - 1]!) };
      });
      console.log(JSON.stringify(order));
      if (!order.ascending) throw new Error("number reads reversed");
    }
    await page.close();
  }
}
await browser.close();
