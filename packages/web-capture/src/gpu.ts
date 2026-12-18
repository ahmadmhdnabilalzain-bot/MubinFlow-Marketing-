// GPU mode: pages that draw with WebGL (shaders, editors, 3D) are
// taken on software WebGL, and the picture waits until the page's
// biggest canvas has drawn something that is not one flat colour.
// Without it, a slow first frame is photographed as a spinner or a
// blank stage. Nothing is clicked, typed or passed.
import type { Page } from "playwright-core";

/** Chromium flags for software WebGL (SwiftShader through ANGLE). */
export const GPU_ARGS = ["--use-gl=angle", "--use-angle=swiftshader",
  "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist",
  "--enable-webgl"];
/** How long a canvas is given to draw its first real frame. */
export const GPU_WAIT_MS = 40000;
/** A canvas smaller than this (each side) is an icon, not a stage. */
export const STAGE_MIN_PX = 160;
/** Share of pixels away from the main colour that counts as drawn. */
export const DRAWN_SHARE = 0.02;

export type CanvasWait = {
  /** A canvas of stage size was on the page. */
  found: boolean;
  /** It held more than one flat colour when the wait ended. */
  drawn: boolean;
  /** Share of its pixels away from its main colour (0 to 1). */
  varied: number;
  waitedMs: number;
};

type Probe = { found: boolean; varied: number | null;
  box: { x: number; y: number; width: number; height: number } | null };

/** Runs in the page: reads the biggest visible canvas inside a frame
 * callback, after the page's own, the one moment a WebGL canvas can be
 * read back. `varied` is the share of pixels away from its main
 * colour; null when the canvas gave nothing to read. */
export function probeCanvas(min: number): Promise<Probe> {
  let best: HTMLCanvasElement | null = null, area = 0;
  for (const c of Array.from(document.querySelectorAll("canvas"))) {
    const r = c.getBoundingClientRect(), s = getComputedStyle(c);
    if (s.display === "none" || s.visibility === "hidden") continue;
    if (r.width < min || r.height < min || c.width < 1) continue;
    if (r.bottom < 0 || r.top > innerHeight) continue;
    if (r.width * r.height > area) { best = c; area = r.width * r.height; }
  }
  if (!best) return Promise.resolve({ found: false, varied: null,
    box: null });
  const cv = best, r = cv.getBoundingClientRect();
  const x = Math.max(0, r.x), y = Math.max(0, r.y);
  const box = { x, y, width: Math.min(r.right, innerWidth) - x,
    height: Math.min(r.bottom, innerHeight) - y };
  return new Promise((done) => requestAnimationFrame(() => {
    const t = document.createElement("canvas");
    t.width = 64; t.height = 64;
    const g = t.getContext("2d", { willReadFrequently: true });
    if (!g) { done({ found: true, varied: null, box }); return; }
    g.drawImage(cv, 0, 0, 64, 64);
    const d = g.getImageData(0, 0, 64, 64).data;
    const bins = new Map<number, number>();
    let seen = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] === 0) continue;
      seen += 1;
      const k = ((d[i]! >> 3) << 10) | ((d[i + 1]! >> 3) << 5)
        | (d[i + 2]! >> 3);
      bins.set(k, (bins.get(k) ?? 0) + 1);
    }
    if (seen < 64 * 64 / 2) { done({ found: true, varied: null, box });
      return; }
    done({ found: true, varied: 1 - Math.max(...bins.values()) / seen,
      box });
  }));
}

/** Runs in the page: the share of pixels of a picture (a data URL)
 * that are away from its main colour. */
export async function variedShare(url: string): Promise<number> {
  const img = new Image();
  img.src = url;
  await img.decode();
  const t = document.createElement("canvas");
  t.width = 64; t.height = 64;
  const g = t.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(img, 0, 0, 64, 64);
  const d = g.getImageData(0, 0, 64, 64).data;
  const bins = new Map<number, number>();
  for (let i = 0; i < d.length; i += 4) {
    const k = ((d[i]! >> 3) << 10) | ((d[i + 1]! >> 3) << 5)
      | (d[i + 2]! >> 3);
    bins.set(k, (bins.get(k) ?? 0) + 1);
  }
  return 1 - Math.max(...bins.values()) / (64 * 64);
}

/** Polls the page's biggest canvas until it has drawn (more than
 * DRAWN_SHARE of its pixels away from one colour) or `maxMs` has
 * passed. A page with no stage-sized canvas returns at once. A canvas
 * that cannot be read back is judged from a picture of its box. */
export async function waitCanvasDrawn(page: Page, maxMs = GPU_WAIT_MS):
  Promise<CanvasWait> {
  const t0 = Date.now();
  let found = false, varied = 0;
  for (;;) {
    const p = await page.evaluate(probeCanvas, STAGE_MIN_PX)
      .catch(() => null);
    if (p && !p.found) break;
    if (p) {
      found = true;
      let v = p.varied;
      if (v === null && p.box && p.box.width >= 1 && p.box.height >= 1) {
        const png = await page.screenshot({ type: "png", clip: p.box,
          timeout: 15000 }).catch(() => null);
        if (png) v = await page.evaluate(variedShare,
          `data:image/png;base64,${png.toString("base64")}`)
          .catch(() => null);
      }
      if (v !== null) varied = v;
      if (v !== null && v > DRAWN_SHARE) break;
    }
    if (Date.now() - t0 >= maxMs) break;
    await page.waitForTimeout(500);
  }
  return { found, drawn: found && varied > DRAWN_SHARE, varied,
    waitedMs: Date.now() - t0 };
}
