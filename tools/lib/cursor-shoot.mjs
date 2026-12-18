// Pictures of a cursor at work, for the cursor beat check (LEDGER 4oa):
// the same scripted pointer, in a real browser with a real mouse, on a
// rival's cursor stage and on ours. Each run gives three stills: while
// the pointer moves, just after it stops, and while it is pressed.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const req = createRequire(new URL(
  '../../packages/cursor-library/package.json', import.meta.url));
const { chromium } = req('playwright-core');

const CHROME = ['/opt/pw-browsers/chromium', process.env.CHROMIUM_PATH]
  .filter(Boolean).find((p) => fs.existsSync(p));
const ARGS = ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader'];
export const STAGE = { width: 582, height: 770 };

/** The pointer's route, as fractions of the stage: a curve, a pause
 * and a press. Both sides get exactly this. */
export const ROUTE = [[0.28, 0.62], [0.4, 0.42], [0.55, 0.6],
  [0.66, 0.42], [0.7, 0.5]];

const pt = (box, [fx, fy]) => ({ x: box.x + fx * box.width,
  y: box.y + fy * box.height });

/** Drives the mouse over `box` and calls `snap(n)` for the three
 * moments. Returns nothing; the pictures are the callback's. */
export async function drive(page, box, snap, route = ROUTE) {
  const p0 = pt(box, route[0]);
  await page.mouse.move(p0.x, p0.y);
  await page.waitForTimeout(250);
  for (let i = 1; i < route.length; i++) {
    const p = pt(box, route[i]);
    await page.mouse.move(p.x, p.y, { steps: 18 });
    if (i === Math.min(3, route.length - 1)) await snap(1);
  }
  await page.waitForTimeout(160);
  await snap(2);
  await page.mouse.down();
  await page.waitForTimeout(380);
  await snap(3);
  await page.mouse.up();
}

async function launch() {
  if (!CHROME) throw new Error('no Chromium found');
  return chromium.launch({ executablePath: CHROME, args: ARGS });
}

/** Three stills of a rival's cursor stage (`.stage`), named
 * `<key>-<n>.png` in `out`. Returns the file names. */
export async function shootRival(url, out, key, route, waitMs = 6000) {
  fs.mkdirSync(out, { recursive: true });
  const browser = await launch();
  const files = [];
  try {
    const page = await browser.newPage({ viewport: { width: 1280,
      height: 800 } });
    await page.goto(url, { waitUntil: 'domcontentloaded',
      timeout: 60000 });
    await page.waitForTimeout(waitMs);
    const box = await page.locator('.stage').first().boundingBox();
    if (!box) throw new Error(`${url}: no .stage on the page`);
    await drive(page, box, async (n) => {
      const f = `${key}-${n}.png`;
      await page.screenshot({ path: path.join(out, f), clip: box });
      files.push(f);
    }, route);
  } finally { await browser.close(); }
  return files;
}

const DOTS = 'radial-gradient(circle,rgba(255,255,255,.12) 1px,'
  + 'transparent 1.5px) 0 0/16px 16px,#16181d';

/** Our stage: the same size, a dark dotted ground, the content the
 * cursor needs, and the real runtime mounted on it. */
export function ourPage(bundleJs, id, settings, content) {
  return `<!doctype html><meta charset=utf-8><body style="margin:0;`
    + `background:#0b0c0f"><div id=stage style="position:relative;`
    + `margin:15px 0 0 369px;width:${STAGE.width}px;height:${STAGE.height}`
    + `px;background:${DOTS};color:#f4f6f8;font:600 15px system-ui;`
    + `overflow:hidden">${content}</div><script>${bundleJs}</script>`
    + `<script>window.M=LIVE.marketingMountCursor(`
    + `document.getElementById("stage"),${JSON.stringify(id)},`
    + `{settings:${JSON.stringify(settings)},hints:{`
    + `hardwareConcurrency:8,reducedMotion:false,coarsePointer:false},`
    + `budget:{frameMs:1e9}})</script>`;
}

/** Three stills of ours; `bundleJs` is the library's browser bundle. */
export async function shootOurs(bundleJs, pair, out, key) {
  fs.mkdirSync(out, { recursive: true });
  const browser = await launch();
  const files = [];
  try {
    const page = await browser.newPage({ viewport: { width: 1280,
      height: 800 } });
    await page.setContent(ourPage(bundleJs, pair.cursor,
      pair.settings ?? {}, [pair.content ?? ''].flat().join('')));
    await page.waitForTimeout(300);
    const box = await page.locator('#stage').boundingBox();
    await drive(page, box, async (n) => {
      const f = `${key}-${n}.png`;
      await page.screenshot({ path: path.join(out, f), clip: box });
      files.push(f);
    }, pair.route);
    const mode = await page.evaluate('M.mode');
    if (mode !== 'live') throw new Error(`ours is ${mode}, not live`);
  } finally { await browser.close(); }
  return files;
}
