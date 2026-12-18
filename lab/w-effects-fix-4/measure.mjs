// Phone frame rate and weight of star and tunnel, as tools/effects-measure
// takes them (software WebGL: a floor, not a phone's rate), not filed to
// the shared measures files.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { pathToFileURL } from 'node:url';
import { launch } from '../../tools/lib/effects-shoot.mjs';

const DEMO = path.resolve(import.meta.dirname,
  '../../packages/site-shaders/demo');
const browser = await launch();
const out = [];
for (const name of ['star', 'tunnel']) {
  const ctx = await browser.newContext({ viewport: { width: 390,
    height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(pathToFileURL(path.join(DEMO, `${name}.measure.html`))
    .href, { waitUntil: 'load' });
  await page.waitForTimeout(1500);
  const f0 = await page.evaluate(() => document.querySelector('.mf-fx')
    .__frames ?? 0);
  await page.waitForTimeout(6000);
  const r = await page.evaluate(() => {
    const e = document.querySelector('.mf-fx');
    return { frames: e.__frames ?? 0, fx: e.getAttribute('data-fx') };
  });
  const html = fs.readFileSync(path.join(DEMO, `${name}.html`));
  out.push({ effect: name, fps: Math.round((r.frames - f0) / 6 * 10) / 10,
    live: r.fx === 'live', pageGzipKb: Math.round(zlib.gzipSync(html)
      .length / 102.4) / 10 });
  await ctx.close();
}
await browser.close();
console.log(JSON.stringify(out));
