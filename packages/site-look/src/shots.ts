// The pictures of a look: the top of the page, and up to three screens
// further down, each stored through Files and returned by reference.
import {
  MARKETING_SITE_LIMITS, MarketingSitePicture, type MarketingSiteWidth,
} from "@payroll/contract";
import type { MarketingFiles } from "@payroll/marketing/marketing";
import type { Page } from "playwright-core";
import type { z } from "zod";
import { pageHeight } from "../../contract/src/site-widths.mjs";
import { sideways } from "../../contract/src/site-overflow.mjs";
import { readHeight } from "./measure";

const SETTLE_MS = 300;
type Shot = z.infer<typeof MarketingSitePicture>;

async function frame(page: Page): Promise<{ bytes: Uint8Array;
  extension: string }> {
  const png = await page.screenshot({ type: "png" });
  if (png.length <= MARKETING_SITE_LIMITS.maxPictureBytes) {
    return { bytes: png, extension: "png" };
  }
  return { bytes: await page.screenshot({ type: "jpeg", quality: 70 }),
    extension: "jpg" };
}

/** Takes the pictures and keeps them; returns them with the page's
 * height. The page is left scrolled back to the top. */
export async function takeShots(page: Page, files: MarketingFiles,
  client: string, height: number): Promise<{ pictures:
  Shot[]; pageHeightPx: number } | { failed: string }> {
  const tall = await page.evaluate(readHeight);
  const pictures: Shot[] = [];
  for (let k = 0; k < MARKETING_SITE_LIMITS.maxPictures; k++) {
    if (k > 0 && k * height >= tall) break;
    const at = await page.evaluate((y) => { window.scrollTo(0, y);
      return Math.round(window.scrollY); }, k * height);
    await page.waitForTimeout(SETTLE_MS);
    const f = await frame(page);
    const put = await files.put(client, { purpose: "evidence", ...f });
    if (!put.ok) return { failed: put.message };
    pictures.push({ ref: put.ref, fromTop: at,
      part: k === 0 ? "top" : "further" });
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  return { pictures, pageHeightPx: tall };
}


/** The top of the page at each width: one picture each, kept through
 * Files, and whether the page scrolls sideways there. The window is
 * put back to its own size after. */
export async function widthShots(page: Page, files: MarketingFiles,
  client: string, widths: readonly MarketingSiteWidth[], height: number):
  Promise<{ width: MarketingSiteWidth; ref: string; overflowX: boolean }[]
  | { failed: string }> {
  const back = page.viewportSize();
  const out: { width: MarketingSiteWidth; ref: string;
    overflowX: boolean }[] = [];
  for (const width of widths) {
    await page.setViewportSize({ width,
      height: pageHeight(width, height) });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(SETTLE_MS);
    const { over: overflowX } = await page.evaluate(sideways, width);
    const put = await files.put(client, { purpose: "evidence",
      ...await frame(page) });
    if (!put.ok) return { failed: put.message };
    out.push({ width, ref: put.ref, overflowX });
  }
  if (back) await page.setViewportSize(back);
  return out;
}
