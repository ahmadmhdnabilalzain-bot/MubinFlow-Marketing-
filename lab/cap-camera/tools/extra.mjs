// node tools/extra.mjs: screen fill ratios and reduced-motion shots.
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:4711';
const b = await chromium.launch({ args: ['--use-angle=swiftshader',
  '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const SIZES = [[1440, 900, 'high', 'wide'], [375, 812, 'low', 'tall']];
for (const [w, h, tier, tag] of SIZES) {
  const mk = (extra) => b.newContext({ viewport: { width: w, height: h },
    deviceScaleFactor: tag === 'tall' ? 2 : 1, ...extra });
  const pg = await (await mk({})).newPage();
  await pg.goto(`${BASE}/02-reveal.html?tier=${tier}&still=2`);
  await pg.waitForFunction('window.__ready === true', null,
    { timeout: 90000 });
  console.log(tag, 'screen fill',
    await pg.evaluate(() => document.body.dataset.screenFill));
  for (const page of ['01-path', '02-reveal']) {
    const rm = await (await mk({ reducedMotion: 'reduce' })).newPage();
    await rm.goto(`${BASE}/${page}.html`);
    await rm.waitForFunction('window.__ready === true');
    await rm.waitForTimeout(1500);
    await rm.screenshot({ fullPage: true, type: 'jpeg', quality: 80,
      path: `shots/${page}-reduced-${tag}.jpg` });
    console.log('shot', page, tag, await rm.evaluate(
      () => document.body.dataset.mode + ' canvases ' +
        (document.querySelector('.pin').offsetHeight)));
  }
}
await b.close();
