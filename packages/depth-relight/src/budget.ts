// The page budget of the WebGL2 relight: the canvas holds no more pixels
// than its box shows at a pixel ratio of 2, and nothing moves while the
// picture is off screen or the tab is hidden.

import {
  ratio as canvasRatio,
} from "../../../tools/lib/governor.mjs";
/** The canvas backing size: the picture's own, or less when the box it
 * is shown in (`css`, in CSS pixels; 0 when unknown) needs less. */
export function backingSize(
  image: { width: number; height: number },
  css: { width: number; height: number },
): { width: number; height: number } {
  const ratio = Math.max(1, canvasRatio(2));
  if (!css.width || !css.height) {
    return { width: image.width, height: image.height };
  }
  const k = Math.min(1, ratio
    * Math.min(css.width / image.width, css.height / image.height));
  return { width: Math.max(1, Math.round(image.width * k)),
    height: Math.max(1, Math.round(image.height * k)) };
}

/** Calls `change(seen)` as `target` leaves or enters the screen, or the
 * tab is hidden or shown. Returns a function that stops watching. */
export function watchSeen(target: Element,
  change: (seen: boolean) => void): () => void {
  let inView = true;
  const tell = () => change(inView && !globalThis.document?.hidden);
  const io = typeof IntersectionObserver === "function"
    ? new IntersectionObserver((entries) => {
      inView = entries[entries.length - 1]?.isIntersecting ?? inView;
      tell();
    }) : null;
  io?.observe(target);
  globalThis.document?.addEventListener("visibilitychange", tell);
  return () => {
    io?.disconnect();
    globalThis.document?.removeEventListener("visibilitychange", tell);
  };
}
