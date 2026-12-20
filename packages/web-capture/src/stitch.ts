// A page too heavy for one full-page picture is taken a screen at a
// time, scrolling down, and the screens are joined in a blank page of
// the same browser. Nothing is sent: the pieces are data in the page.
import { NAME_SHIM } from "../../site-look/src/name-shim.mjs";
import type { Browser, Page } from "playwright-core";

export type Piece = { png: Buffer; at: number };

/** Draws pieces (each at its height from the top) in one picture. */
function join(a: { w: number; h: number; parts: { b: string; at: number }[] }):
  Promise<string> {
  const c = document.createElement("canvas");
  c.width = a.w; c.height = a.h;
  const x = c.getContext("2d")!;
  return Promise.all(a.parts.map((p) => new Promise<void>((ok) => {
    const img = new Image();
    img.onload = () => { x.drawImage(img, 0, p.at); ok(); };
    img.onerror = () => ok();
    img.src = `data:image/png;base64,${p.b}`;
  }))).then(() => c.toDataURL("image/png").split(",")[1]!);
}

/** One picture from pieces; the later piece covers an overlap. */
export async function joinPieces(browser: Browser, w: number, h: number,
  pieces: Piece[]): Promise<Buffer> {
  const ctx = await browser.newContext();
  try {
    const page = await ctx.newPage();
    await page.addInitScript(NAME_SHIM);
    await page.goto("about:blank");
    const b = await page.evaluate(join, { w, h, parts: pieces.map((p) => ({
      b: p.png.toString("base64"), at: p.at })) });
    return Buffer.from(b, "base64");
  } finally { await ctx.close(); }
}

/** The part of a picture from `y`, `h` tall: a piece at `-y`. */
export const cropPicture = (browser: Browser, png: Buffer, w: number,
  y: number, h: number) => joinPieces(browser, w, h, [{ png, at: -y }]);

/** The page from the top to `height`, a screen at a time. */
export async function stitchPage(browser: Browser, page: Page, w: number,
  height: number, vh: number): Promise<Buffer> {
  const pieces: Piece[] = [];
  for (let y = 0; y < height; y += vh) {
    const at = Math.max(0, Math.min(y, height - vh));
    await page.evaluate((to) => window.scrollTo(
      { top: to, left: 0, behavior: "instant" }), at);
    await page.waitForTimeout(250);
    pieces.push({ png: await page.screenshot({ type: "png",
      timeout: 15000 }), at });
  }
  await page.evaluate(() => window.scrollTo(
    { top: 0, left: 0, behavior: "instant" }));
  return joinPieces(browser, w, height, pieces);
}
