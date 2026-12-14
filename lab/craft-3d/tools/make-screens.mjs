// Real screenshots of a real responsive page: the texture sources.
// Desktop 1440x900 @2x, phone 390x844 @3x. Run: node tools/make-screens.mjs
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const src = pathToFileURL(path.resolve('tools/screens/dashboard.html')).href;
const shots = [
  { name: 'dashboard-desktop', w: 1440, h: 900, dpr: 2 },
  { name: 'dashboard-phone', w: 390, h: 844, dpr: 3 },
];
const b = await chromium.launch();
for (const s of shots) {
  const ctx = await b.newContext({
    viewport: { width: s.w, height: s.h }, deviceScaleFactor: s.dpr });
  const p = await ctx.newPage();
  await p.goto(src);
  await p.screenshot({ path: `public/screens/${s.name}.jpg`,
    type: 'jpeg', quality: 82 });
  await ctx.close();
}
await b.close();
