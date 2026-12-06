// One frame out of a page: seek, then a lossless PNG. The picture is
// the same as Playwright's own screenshot; only the PNG is written
// with the fast setting (bigger bytes, same pixels).
import type { CDPSession, Page } from 'playwright-core';

/** Summed time of each step across all pages, in ms: for measuring
 * where a render goes. Cheap enough to always keep. */
export const stepTimes = { seek: 0, capture: 0, average: 0, finish: 0 };

export interface Shooter {
  /** PNG bytes of `frame`, retried twice before the render stops. */
  shot(frame: number): Promise<Buffer>;
}

/** `scale` is device pixels per canvas pixel: the capture is that
 * many times the canvas size (2 draws at twice the size, 0.5 is a
 * draft). Without it the capture would be in layout pixels. */
export async function cdpShooter(
  page: Page, canvas: { width: number; height: number }, scale: number,
): Promise<Shooter> {
  const cdp: CDPSession = await page.context().newCDPSession(page);
  return {
    async shot(frame) {
      for (let attempt = 1; ; attempt++) {
        try {
          const t0 = Date.now();
          await page.evaluate((f) => window.__studio.seek(f), frame);
          const t1 = Date.now();
          const r = await cdp.send('Page.captureScreenshot',
            { format: 'png', optimizeForSpeed: true,
              clip: { x: 0, y: 0, width: canvas.width,
                height: canvas.height, scale } });
          stepTimes.seek += t1 - t0;
          stepTimes.capture += Date.now() - t1;
          return Buffer.from(r.data, 'base64');
        } catch (e) {
          if (attempt >= 3) throw e;
        }
      }
    },
  };
}

/** The slower reference path: Playwright's own screenshot. */
export function playwrightShooter(page: Page): Shooter {
  return {
    async shot(frame) {
      for (let attempt = 1; ; attempt++) {
        try {
          await page.evaluate((f) => window.__studio.seek(f), frame);
          return await page.screenshot({ type: 'png',
            animations: 'disabled' });
        } catch (e) {
          if (attempt >= 3) throw e;
        }
      }
    },
  };
}
