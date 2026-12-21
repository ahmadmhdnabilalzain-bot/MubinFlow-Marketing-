// The page as a ScreenShoot: each recording frame goes in as a data
// URL, the picture comes back as bytes. Used by the tests and the run.
import type { Page } from "playwright-core";
import type { ScreenFit } from "../src/fit";
import type { ScreenShoot } from "../src/clip";

type Live = { LIVE: { shoot: (...x: unknown[]) => Promise<string>;
  pixel: (u: string, x: number, y: number) => Promise<number[]> } };

export const pageShoot = (page: Page, device: string,
  fit: ScreenFit = "cover"): ScreenShoot => async (s, w, h, type, frame) => {
  const url = await page.evaluate(([i, q, a, b, t, f, k]) =>
    (globalThis as unknown as Live).LIVE.shoot(i, q, a, b, t, f, k),
  [device, s, w, h, type, `data:image/jpeg;base64,${frame.toString(
    "base64")}`, fit] as const);
  return Buffer.from(url.split(",")[1]!, "base64");
};

/** The r, g, b, a of one pixel of a picture handed back by a shoot. */
export const pagePixel = (page: Page, png: Buffer, x: number, y: number) =>
  page.evaluate(([u, a, b]) => (globalThis as unknown as Live).LIVE.pixel(
    u as string, a as number, b as number),
  [`data:image/png;base64,${png.toString("base64")}`, x, y] as const);
