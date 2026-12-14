// The gate as a control: click it on the Decide beat to approve.
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';

const BASE = process.env.BASE || 'http://127.0.0.1:4373';
const b = await chromium.launch({ args: ['--use-gl=angle',
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist'] });
const pg = await (await b.newContext({ viewport: { width: 1440,
  height: 900 } })).newPage();
await pg.goto(`${BASE}/en/?scene=force`);
await pg.waitForTimeout(5000);
const go = (f) => pg.evaluate((k) => scrollTo(0, (document
  .querySelector('.stage').offsetHeight - innerHeight) * k), f);
await go(0.7); await pg.waitForTimeout(4000);
await pg.screenshot({ path: 'shots/gate-before-click.jpg' });
await pg.mouse.move(950, 450); await pg.waitForTimeout(400);
await pg.mouse.click(950, 450); await pg.waitForTimeout(1200);
await pg.screenshot({ path: 'shots/gate-after-click.jpg' });
console.log(await pg.evaluate(() => document
  .querySelector('.ap-done').hidden));
await b.close();
