// The picture of a stage mount: the order's own file, which the page
// holds as the <img> of the mount's fallback. The adapters read it,
// draw on a canvas behind it, and hide the <img> only once they do.
import { marketingFromRgba8, type MarketingRaster }
  from "@src/image-effects/src/raster";

export async function pictureOf(host: HTMLElement):
Promise<HTMLImageElement> {
  const img = host.querySelector("img");
  if (!img) throw new Error("the mount holds no picture");
  try { await img.decode(); } catch {
    throw new Error("the picture did not load");
  }
  if (!img.naturalWidth) throw new Error("the picture is empty");
  return img;
}

/** The picture's size with its long side at most `max`. */
export function fitted(img: HTMLImageElement, max: number) {
  const k = Math.min(1, max / Math.max(img.naturalWidth,
    img.naturalHeight));
  return { width: Math.max(1, Math.round(img.naturalWidth * k)),
    height: Math.max(1, Math.round(img.naturalHeight * k)) };
}

/** The picture as float RGBA, long side at most `max`. */
export function rasterOf(img: HTMLImageElement, max: number):
MarketingRaster {
  const { width, height } = fitted(img, max);
  const cv = document.createElement("canvas");
  cv.width = width; cv.height = height;
  const cx = cv.getContext("2d")!;
  cx.drawImage(img, 0, 0, width, height);
  return marketingFromRgba8(width, height,
    cx.getImageData(0, 0, width, height).data);
}

/** A canvas behind the host's content, the picture's place. */
export function pictureCanvas(host: HTMLElement,
  img: HTMLImageElement): HTMLCanvasElement {
  const cv = document.createElement("canvas");
  cv.setAttribute("aria-hidden", "true");
  cv.style.cssText = "position:absolute;inset:0;z-index:-1;width:100%;"
    + "height:100%;object-fit:contain;pointer-events:none";
  host.prepend(cv);
  img.style.opacity = "0";
  return cv;
}

/** Gives the picture back (the adapter failed after it was hidden). */
export function restore(img: HTMLImageElement, cv: HTMLCanvasElement) {
  img.style.opacity = ""; cv.remove();
}

/** Pixels to draw at: the host's box times the screen's ratio, the
 * long side at most `max`. */
export function boxSize(host: HTMLElement, max: number, dprMax = 2) {
  const b = host.getBoundingClientRect();
  const k = Math.min(devicePixelRatio || 1, dprMax);
  const w = Math.max(1, b.width * k), h = Math.max(1, b.height * k);
  const s = Math.min(1, max / Math.max(w, h));
  return { width: Math.max(1, Math.round(w * s)),
    height: Math.max(1, Math.round(h * s)) };
}
