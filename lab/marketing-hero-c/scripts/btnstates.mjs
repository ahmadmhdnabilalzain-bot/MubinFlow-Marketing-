// Button states sheet: rest, hover, focus, pressed.
// node scripts/btnstates.mjs w h lang  ->  shots/_bs/*.png
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import { mkdirSync } from 'node:fs';

const [w, h, lang] = [+process.argv[2], +process.argv[3], process.argv[4]];
const BASE = process.env.BASE || 'http://127.0.0.1:4373';
mkdirSync('shots/_bs', { recursive: true });
const b = await chromium.launch();
const pg = await (await b.newContext({ viewport: { width: w, height: h },
  isMobile: w < 800, hasTouch: w < 800 })).newPage();
await pg.goto(`${BASE}/${lang}/?scene=off`);
await pg.waitForTimeout(800);
const go = (f) => pg.evaluate((k) => scrollTo(0, (document
  .querySelector('.stage').offsetHeight - innerHeight) * k), f);
const btns = [['start', '#start', 0], ['prices', '.btn-ghost', 0],
  ['approve', '#btn-approve', 0.7], ['revise', '#btn-revise', 0.7], ['lang', '.lang', 0],
  ['logo', '.logo', 0], ['card', '.wk-ad', 0.55]];
for (const [name, sel, f] of btns) {
  await go(f); await pg.waitForTimeout(1800);
  await go(f); await pg.waitForTimeout(1800);
  const el = pg.locator(`${sel}:visible`).first();
  const bb = await el.boundingBox();
  const clip = { x: Math.max(0, bb.x - 22), y: Math.max(0, bb.y - 22),
    width: bb.width + 44, height: bb.height + 44 };
  const cx = bb.x + bb.width / 2; const cy = bb.y + bb.height / 2;
  await pg.mouse.move(2, h - 2); await pg.waitForTimeout(500);
  await pg.screenshot({ path: `shots/_bs/${name}-rest.png`, clip });
  await pg.mouse.move(cx, cy, { steps: 4 }); await pg.waitForTimeout(700);
  await pg.screenshot({ path: `shots/_bs/${name}-hover.png`, clip });
  await pg.mouse.down(); await pg.waitForTimeout(500);
  await pg.screenshot({ path: `shots/_bs/${name}-pressed.png`, clip });
  await pg.mouse.move(2, h - 2); await pg.mouse.up();
  await pg.keyboard.press('Shift');
  await el.focus().catch(() => {}); await pg.waitForTimeout(600);
  await pg.screenshot({ path: `shots/_bs/${name}-focus.png`, clip });
  await pg.evaluate(() => document.activeElement.blur());
}
await b.close();
