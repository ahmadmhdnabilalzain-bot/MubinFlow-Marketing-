// Debug stills at story positions. node scripts/states.mjs w h lang
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';

const [w, h, lang] = [+process.argv[2], +process.argv[3], process.argv[4]];
const BASE = process.env.BASE || 'http://127.0.0.1:4373';
const b = await chromium.launch({ args: ['--use-gl=angle',
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist'] });
const pg = await (await b.newContext({ viewport: { width: w, height: h },
  isMobile: w < 800, hasTouch: w < 800 })).newPage();
pg.on('pageerror', (e) => console.log('pageerror:', e.message));
await pg.goto(`${BASE}/${lang}/?scene=force`);
await pg.waitForTimeout(5000);
const go = (f) => pg.evaluate((k) => scrollTo(0, (document
  .querySelector('.stage').offsetHeight - innerHeight) * k), f);
for (const [f, name] of [[0.3, 'plan'], [0.5, 'make'], [0.72, 'decide']]) {
  await go(f); await pg.waitForTimeout(3500);
  await pg.screenshot({ path: `shots/_s-${lang}-${w}-${name}.png` });
}
await pg.click('#btn-approve').catch(() => {});
await pg.waitForTimeout(900);
await pg.screenshot({ path: `shots/_s-${lang}-${w}-flare.png` });
await pg.waitForTimeout(3000);
await pg.screenshot({ path: `shots/_s-${lang}-${w}-after.png` });
await go(0.95); await pg.waitForTimeout(3000);
await pg.screenshot({ path: `shots/_s-${lang}-${w}-close.png` });
await b.close();
