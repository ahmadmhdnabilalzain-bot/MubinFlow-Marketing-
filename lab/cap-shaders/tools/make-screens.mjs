// The two texture sources: real pages, screenshotted at 1280x800 and 390x844.
// Run: NODE_PATH=$(npm root -g) node tools/make-screens.mjs
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const SIZES = [
  { tag: '', w: 1280, h: 800, dpr: 1.5 },
  { tag: '-phone', w: 390, h: 844, dpr: 2.5 },
];
const b = await chromium.launch();
for (const name of ['overview', 'planner']) {
  for (const s of SIZES) {
    const ctx = await b.newContext({
      viewport: { width: s.w, height: s.h }, deviceScaleFactor: s.dpr });
    const p = await ctx.newPage();
    await p.goto(pathToFileURL(
      path.resolve(`tools/screens/${name}.html`)).href);
    await p.screenshot({ path: `public/screens/${name}${s.tag}.jpg`,
      type: 'jpeg', quality: 84 });
    await ctx.close();
  }
}
await b.close();
