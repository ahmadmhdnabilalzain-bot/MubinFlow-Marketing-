// Shoot 1440 and 375 at scroll 0, 50% and 100% into shots/.
// Usage: npm run build && node tools/shoot.mjs [outDir]
import fs from 'node:fs';
import { BASE, launch, scrollTo, startPreview, watchConsole }
  from './browser.mjs';

const out = process.argv[2] ?? 'shots';
const VIEWS = [
  { name: '1440', width: 1440, height: 900, mobile: false },
  { name: '375', width: 375, height: 812, mobile: true },
];
const STOPS = [0, 0.5, 1];

fs.mkdirSync(out, { recursive: true });
const stop = await startPreview();
const browser = await launch();
const sink = { errors: [], warnings: [] };
for (const v of VIEWS) {
  const ctx = await browser.newContext({
    viewport: { width: v.width, height: v.height },
    deviceScaleFactor: 1, hasTouch: v.mobile, isMobile: v.mobile,
  });
  const page = await ctx.newPage();
  watchConsole(page, sink);
  await page.goto(`${BASE}/?quality=medium`, { waitUntil: 'load' });
  await page.waitForTimeout(6000);
  for (const f of STOPS) {
    await scrollTo(page, f);
    const file = `${out}/${v.name}-${Math.round(f * 100)}.jpg`;
    await page.screenshot({ path: file, type: 'jpeg', quality: 86 });
    console.log('shot', file);
  }
  await ctx.close();
}
await browser.close();
stop();
console.log('console errors:', sink.errors.length);
sink.errors.forEach((e) => console.log('  ERR', e.slice(0, 200)));
console.log('console warnings:', sink.warnings.length);
sink.warnings.slice(0, 5)
  .forEach((e) => console.log('  WARN', e.slice(0, 160)));
process.exit(sink.errors.length ? 1 : 0);
