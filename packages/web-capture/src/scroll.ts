// A slow scroll from the top to the bottom: it brings in lazy
// content for the full picture, and it is the recording's motion.
import type { Page } from "playwright-core";
import { findScroller, freeScroller, scrollInner } from "./inpage-scroller";

const readHeight = () => Math.max(document.documentElement.scrollHeight,
  document.body?.scrollHeight ?? 0);

export type ScrollPlan = { stepPx: number; pauseMs: number;
  maxMs: number; maxHeight: number };

/** Scrolls down in steps; the height is read again each step, so a
 * page that grows is followed up to `maxHeight`. Ends at the top. */
export async function slowScroll(page: Page, p: ScrollPlan):
  Promise<number> {
  const t0 = Date.now();
  let y = 0, h = await page.evaluate(readHeight);
  const vh = page.viewportSize()?.height ?? 800;
  while (y + vh < Math.min(h, p.maxHeight) && Date.now() - t0 < p.maxMs) {
    y += p.stepPx;
    await page.evaluate((to) => window.scrollTo(0, to), y);
    await page.waitForTimeout(p.pauseMs);
    h = await page.evaluate(readHeight);
  }
  return h;
}

/** Waits (a few seconds at most) for the images on the page to land. */
export async function imagesLanded(page: Page, ms = 3000): Promise<void> {
  await page.evaluate((limit) => Promise.race([
    Promise.all(Array.from(document.images).map((i) => i.complete
      ? null : new Promise((ok) => { i.onload = i.onerror = ok; }))),
    new Promise((ok) => setTimeout(ok, limit))]), ms).catch(() => undefined);
}

/** Back to the top for real: no smooth scrolling, no scroll anchoring,
 * and again until the page has stopped moving it. */
export async function toTop(page: Page): Promise<void> {
  await page.addStyleTag({ content: "html,body{scroll-behavior:auto "
    + "!important;overflow-anchor:none !important}" }).catch(() => null);
  for (let i = 0; i < 8; i++) {
    const y = await page.evaluate(() => { window.scrollTo(
      { top: 0, left: 0, behavior: "instant" });
    return window.scrollY; });
    if (y === 0) { await page.waitForTimeout(200);
      if (await page.evaluate(() => window.scrollY) === 0) return; }
    await page.waitForTimeout(250);
  }
}
export { readHeight };

/** For a page that scrolls one inner box: walks the box down so its
 * lazy content loads, then frees it so the document is as tall as
 * the box. Returns the new document height, or 0 if no such box. */
export async function walkInner(page: Page, stepPx: number, pauseMs: number,
  maxMs: number): Promise<number> {
  const first = await page.evaluate(findScroller);
  if (first === 0) return 0;
  const t0 = Date.now();
  let y = 0, h = first;
  while (y < h && Date.now() - t0 < maxMs) {
    y += stepPx;
    h = await page.evaluate(scrollInner, y);
    await page.waitForTimeout(pauseMs);
  }
  return page.evaluate(freeScroller);
}
