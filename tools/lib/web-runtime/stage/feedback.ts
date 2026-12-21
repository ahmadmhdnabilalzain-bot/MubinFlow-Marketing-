// distort-feedback: a feedback loop over the order's picture; the
// pointer draws into it. Under reduced motion the loop does not run
// and the plain picture stays.
import { mountFeedback } from "@src/fx-distort/src/mount";
import type { Adapter } from "../core";
import { onContextLost, releaseGl, visibleFrames } from "./life";
import { boxSize, pictureCanvas, pictureOf, restore } from "./pic";

type Pt = { x: number; y: number };

export const distortFeedback: Adapter = async (host, p, env) => {
  const img = await pictureOf(host);
  if (env.reducedMotion) return;
  const cv = pictureCanvas(host, img);
  const { width, height } = boxSize(host, 640, 1);
  const fb = mountFeedback(cv, { width, height, source: img,
    params: { decay: p.decay, zoom: p.zoom, rotate: p.rotate,
      inject: p.inject, colour: p.colour, radius: p.radius } });
  if (fb.mode === "refused") {
    restore(img, cv); throw new Error(fb.reason ?? "refused");
  }
  if (fb.canvas !== cv) fb.canvas.style.cssText = cv.style.cssText;
  let last: Pt | null = null, now: Pt | null = null;
  const uv = (e: PointerEvent): Pt => { const b = host
    .getBoundingClientRect();
  return { x: (e.clientX - b.left) / b.width,
    y: 1 - (e.clientY - b.top) / b.height }; };
  const move = (e: PointerEvent) => { now = uv(e); };
  const leave = () => { last = now = null; };
  host.addEventListener("pointermove", move);
  host.addEventListener("pointerleave", leave);
  const stop = visibleFrames(host, () => {
    const segs = last && now ? [{ x0: last.x, y0: last.y, x1: now.x,
      y1: now.y }] : [];
    last = now; fb.step(segs);
  });
  const unlisten = () => {
    host.removeEventListener("pointermove", move);
    host.removeEventListener("pointerleave", leave);
  };
  // A lost context hands the plain picture back.
  const off = onContextLost(fb.canvas, () => {
    stop(); unlisten(); restore(img, fb.canvas);
  });
  return { dispose() {
    stop(); off(); unlisten(); releaseGl(fb.canvas);
  } };
};
