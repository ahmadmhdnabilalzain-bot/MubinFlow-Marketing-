// The frames of one shader, for an order: every frame drawn by the real
// renderer in headless Chromium (software WebGL2), written as numbered
// JPEGs 00001.jpg, 00002.jpg ... that the studio reads as a sequence.
//   npx tsx live/shader-frames.ts <shaderId> <outDir> [--width 540]
//     [--height 960] [--fps 30] [--seconds 5]
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { filmSizeProblem } from "../../../org/film-sizes.mjs";
import { bundle, openPage } from "./bundle";

export type FrameOptions = { width: number; height: number; fps: number;
  seconds: number };

export function checkFrameOptions(o: FrameOptions): void {
  const whole = (n: number) => Number.isInteger(n) && n > 0;
  if (!whole(o.width) || !whole(o.height)) {
    throw new Error("size must be whole pixels");
  }
  const big = filmSizeProblem(o.width, o.height);
  if (big) throw new Error(big);
  if (!whole(o.fps) || o.fps > 60) throw new Error("fps 1 to 60");
  if (!(o.seconds > 0 && o.seconds <= 15)) {
    throw new Error("seconds above 0 and at most 15");
  }
}

/** Draws every frame of `id` into `dir`; the count of frames written.
 * An id that is not a shader of the library is refused in words. */
export async function renderShaderFrames(id: string, dir: string,
  o: FrameOptions): Promise<number> {
  checkFrameOptions(o);
  const { browser, page } = await openPage(await bundle());
  try {
    const ids = await page.evaluate(() => (globalThis as unknown as {
      MF: { MARKETING_SHADERS: { id: string }[] } }).MF.MARKETING_SHADERS
      .map((s) => s.id));
    if (!ids.includes(id)) throw new Error(`no such shader: ${id}`);
    mkdirSync(dir, { recursive: true });
    const n = Math.round(o.fps * o.seconds);
    for (let i = 0; i < n; i++) {
      const url = await page.evaluate(([a, t, w, h]) =>
        (globalThis as unknown as { LIVE: { frame: (...x: unknown[]) =>
          string } }).LIVE.frame(a, t, w, h, "image/jpeg"),
      [id, i / o.fps, o.width, o.height] as const) as string;
      writeFileSync(path.join(dir, `${String(i + 1).padStart(5, "0")}.jpg`),
        Buffer.from(url.slice(url.indexOf(",") + 1), "base64"));
    }
    return n;
  } finally { await browser.close(); }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2);
  const flag = (k: string, d: number) => {
    const i = a.indexOf(`--${k}`); return i < 0 ? d : Number(a[i + 1]); };
  const n = await renderShaderFrames(a[0]!, a[1]!, { width: flag("width",
    540), height: flag("height", 960), fps: flag("fps", 30),
  seconds: flag("seconds", 5) });
  console.log(`wrote ${n} frames to ${a[1]}`);
}
