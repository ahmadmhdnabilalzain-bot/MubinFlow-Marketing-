// The scroll tour: screenshots, overflow, covered controls, text.
import {
  flatGrid, maxEmptyRect, emptyFraction, nextStop, mergeText,
} from './measure.mjs';
import { collectText, coverCheck } from './page-fns.mjs';

const MAX_STOPS = 60;
const SETTLE_MS = 450;

// Decode a PNG in a blank helper page and return its flat-cell grid.
export async function voidOf(helper, png) {
  const b64 = png.toString('base64');
  const grid = await helper.evaluate(async ([b, src]) => {
    const blob = await (await fetch(`data:image/png;base64,${b}`)).blob();
    const bmp = await createImageBitmap(blob);
    const cv = new OffscreenCanvas(bmp.width, bmp.height);
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(bmp, 0, 0);
    const d = ctx.getImageData(0, 0, bmp.width, bmp.height).data;
    return (new Function(`return ${src}`))()(d, bmp.width, bmp.height, 8, 10);
  }, [b64, flatGrid.toString()]);
  const rect = maxEmptyRect(grid.flat, grid.cols, grid.rows);
  return { rect, cols: grid.cols, rows: grid.rows,
    fraction: emptyFraction(rect, grid.cols, grid.rows) };
}

async function maxScroll(page) {
  return page.evaluate(() => Math.max(0,
    document.documentElement.scrollHeight - innerHeight));
}

async function observe(page, helper, idx, y, shot, covered) {
  const o = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth, iw: innerWidth,
    y: Math.round(scrollY),
  }));
  for (const c of await page.evaluate(coverCheck)) {
    const prev = covered.get(c.k) || { seen: 0, hidden: 0, ...c };
    prev.seen += 1;
    if (!c.ok) prev.hidden += 1;
    covered.set(c.k, { ...prev, by: c.by });
  }
  const step = { n: idx, y: o.y, overflow: o.sw > o.iw, sw: o.sw, iw: o.iw };
  if (shot) step.void = await voidOf(helper, await page.screenshot());
  return step;
}

// Walk the page in half-viewport stops; every second stop is a shot.
export async function tour(page, helper, vp) {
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
    steps.push(await observe(page, helper, idx, cur, shot, covered));
    if (cur >= max) break;
    y = nextStop(cur, vp.height, max);
  }
  const text = mergeText(first, await page.evaluate(collectText));
  return { steps, covered, text };
}
