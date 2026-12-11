// Make the page ready to be read: fonts in, animations done, the
// block on screen. Display text is otherwise read before it is painted.
import type { Page } from "playwright-core";
import { cropPng } from "./render";

export const SETTLE_MS = 600;

/** Fonts, then reduced motion (so entry animations end at once), then
 *  a timed settle, then any finite animation still running is
 *  finished by hand. */
export async function settle(page: Page, ms = SETTLE_MS): Promise<void> {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.evaluate("document.fonts.ready.then(() => true)");
  await page.waitForTimeout(ms);
  await page.evaluate(`document.getAnimations().forEach((a) => {
    try { a.finish(); } catch (e) { /* infinite: leave it */ }
  })`);
  await page.evaluate("document.fonts.ready.then(() => true)");
}

/** Bring one block into the middle of the viewport. */
export async function bringIn(page: Page, sel: string): Promise<void> {
  await page.evaluate((s) => {
    document.querySelector(s)?.scrollIntoView(
      { block: "center", inline: "nearest" });
  }, sel);
  await page.waitForTimeout(80);
}

/** Focus an element that is off screen until focused. True when it
 *  is on screen afterwards; false means it is not shown. */
export async function focusIn(page: Page, sel: string): Promise<boolean> {
  return page.evaluate((s) => {
    const el = document.querySelector<HTMLElement>(s);
    if (!el) return false;
    el.focus();
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.right > 0 && r.bottom > 0
      && r.left < innerWidth && r.top < innerHeight;
  }, sel);
}

/** Let go of the focus, so a focus-only block goes back off screen. */
export async function blur(page: Page): Promise<void> {
  await page.evaluate(
    "document.activeElement instanceof HTMLElement"
    + " && document.activeElement.blur()");
}

/** Chromium paints a blank page when a right-to-left page has a box
 *  placed far off to the left (a skip link at left:-9999px): every
 *  block then reads as unread. Clipping paint to the page cures it,
 *  and is done once, after the scan and before any picture. */
export async function readyToCapture(page: Page): Promise<void> {
  await page.addStyleTag({ content: "html{contain:paint}" });
}

/** A picture of one block, cut from a viewport screenshot when it
 *  fits the viewport, else an element screenshot. */
export async function capture(page: Page, sel: string): Promise<Buffer> {
  const r = await page.evaluate((s) => {
    const b = document.querySelector(s)?.getBoundingClientRect();
    return b ? { x0: b.left, y0: b.top, x1: b.right, y1: b.bottom } : null;
  }, sel);
  const vp = page.viewportSize();
  const fits = r && vp && r.x0 >= 0 && r.y0 >= 0 && r.x1 <= vp.width
    && r.y1 <= vp.height;
  if (!fits) return page.locator(sel).screenshot({ timeout: 8000 });
  return cropPng(await page.screenshot({ timeout: 8000 }), r, 0);
}
