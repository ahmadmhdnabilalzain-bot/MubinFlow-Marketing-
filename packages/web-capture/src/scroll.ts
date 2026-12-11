// A slow scroll from the top to the bottom: it brings in lazy
// content for the full picture, and it is the recording's motion.
import type { Page } from "playwright-core";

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

export const toTop = (page: Page) => page.evaluate(
  () => window.scrollTo(0, 0));
export { readHeight };
