// Smoke-test the three alternate modes: WebGL missing, reduced motion,
// right-to-left. Prints one line per check; exits 1 on any failure.
import { BASE, launch, startPreview, watchConsole } from './browser.mjs';

const stop = await startPreview();
const browser = await launch();
const sink = { errors: [], warnings: [] };
let failed = 0;
const check = (name, ok) => {
  console.log(ok ? 'PASS' : 'FAIL', name);
  if (!ok) failed += 1;
};

async function open(query, shot) {
  const ctx = await browser.newContext({ viewport: { width: 1440,
    height: 900 } });
  const page = await ctx.newPage();
  watchConsole(page, sink);
  await page.goto(`${BASE}/?${query}`, { waitUntil: 'load' });
  await page.waitForTimeout(12000);
  if (shot) await page.screenshot({ path: shot, type: 'jpeg', quality: 84 });
  return page;
}

let page = await open('webgl=off', 'shots/mode-no-webgl.jpg');
check('no-webgl: still image with alt text',
  (await page.locator('picture.fallback img[alt]').count()) === 1);
check('no-webgl: no canvas', (await page.locator('canvas').count()) === 0);

page = await open('motion=reduce', 'shots/mode-reduced.jpg');
check('reduced: html.reduced set',
  await page.evaluate(() => document.documentElement.classList
    .contains('reduced')));
check('reduced: no smooth-scroll class',
  !(await page.evaluate(() => document.documentElement.classList
    .contains('smooth'))));
check('reduced: all three headlines in flow',
  (await page.locator('.stop .headline').count()) === 3);

page = await open('lang=ar', 'shots/mode-rtl.jpg');
check('rtl: dir is rtl',
  (await page.evaluate(() => document.documentElement.dir)) === 'rtl');

await browser.close();
stop();
check('console has no errors', sink.errors.length === 0);
sink.errors.forEach((e) => console.log('  ERR', e.slice(0, 200)));
process.exit(failed ? 1 : 0);
