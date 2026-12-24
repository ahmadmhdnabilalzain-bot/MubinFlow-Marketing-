// The scroll tour: screenshots, overflow, covered controls, text.
import { sideways }
  from '../../../contract/src/site-overflow.mjs';
import {
  flatGrid, maxEmptyRect, emptyFraction, nextStop, mergeText, maskRects,
  FLAT_TOL,
} from './measure.mjs';
import { collectText } from './page-fns.mjs';
import {
  CTRL_SEL, CTRL_HELPERS, coverCheck, contentRects,
} from './page-ui.mjs';
import { inPage } from './arabic.mjs';

const CELL = 8;
import { mkdirSync, writeFileSync } from 'node:fs';

const MAX_STOPS = 60;
const SETTLE_MS = 450;

// Decode a PNG in a blank helper page and return its flat-cell grid.
export async function voidOf(helper, png, rects = []) {
  const b64 = png.toString('base64');
  const grid = await helper.evaluate(async ([b, src, cell, tol]) => {
    const blob = await (await fetch(`data:image/png;base64,${b}`)).blob();
    const bmp = await createImageBitmap(blob);
    const cv = new OffscreenCanvas(bmp.width, bmp.height);
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(bmp, 0, 0);
    const d = ctx.getImageData(0, 0, bmp.width, bmp.height).data;
    const fn = new Function(`return ${src}`)();
    return fn(d, bmp.width, bmp.height, cell, tol);
  }, [b64, flatGrid.toString(), CELL, FLAT_TOL]);
  const flat = maskRects(grid.flat, grid.cols, grid.rows, rects, CELL);
  const rect = maxEmptyRect(flat, grid.cols, grid.rows);
  return { rect, cols: grid.cols, rows: grid.rows,
    fraction: emptyFraction(rect, grid.cols, grid.rows) };
}

async function maxScroll(page) {
  return page.evaluate(() => Math.max(0,
    document.documentElement.scrollHeight - innerHeight));
}

// BAR_CHECK_SHOTS=<dir> saves every tour screenshot as evidence.
// `onShot(png, width, y)` hands each one to the caller as well.
function keepShot(png, width, y, onShot) {
  if (onShot) onShot(png, width, y);
  const dir = process.env.BAR_CHECK_SHOTS;
  if (!dir) return;
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/${width}-y${y}.png`, png);
}

async function observe(page, helper, idx, y, shot, covered, vp, onShot) {
  const across = await page.evaluate(sideways, vp.width);
  const at = await page.evaluate(() => Math.round(scrollY));
  const found = await inPage(page, coverCheck, CTRL_HELPERS, CTRL_SEL);
  for (const c of found) {
    const prev = covered.get(c.k) || { seen: 0, hidden: 0, ...c };
    prev.seen += 1;
    if (!c.ok) prev.hidden += 1;
    covered.set(c.k, { ...prev, by: c.by });
  }
  const step = { n: idx, y: at, overflow: across.over, sw: across.width,
    iw: vp.width };
  if (shot) {
    const png = await page.screenshot();
    keepShot(png, vp.width, step.y, onShot);
    const rects = await page.evaluate(contentRects);
    step.void = await voidOf(helper, png, rects);
  }
  return step;
}

// Walk the page in half-viewport stops; every second stop is a shot.
export async function tour(page, helper, vp, onShot) {
  const steps = [];
  const covered = new Map();
  const first = await page.evaluate(collectText);
  let y = 0;
  for (let idx = 0; idx < MAX_STOPS; idx += 1) {
    const max = await maxScroll(page);
    const cur = Math.min(y, max);
    await page.evaluate((v) => window.scrollTo(0, v), cur);
    await page.waitForTimeout(SETTLE_MS);
    const shot = idx % 2 === 0 || cur >= max;
    steps.push(await observe(page, helper, idx, cur, shot, covered, vp,
      onShot));
    if (cur >= max) break;
    y = nextStop(cur, vp.height, max);
  }
  const text = mergeText(first, await page.evaluate(collectText));
  return { steps, covered, text };
}
