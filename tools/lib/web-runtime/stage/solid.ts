// sdf-solid: a raymarched solid over the order's picture.
import { solidRenderer } from "@src/sdf-solids/src/render";
import { budgetSize } from "@src/sdf-solids/src/budget";
import type { Adapter } from "../core";
import { pictureCanvas, pictureOf, restore } from "./pic";

export const sdfSolid: Adapter = async (host, p, env) => {
  const img = await pictureOf(host);
  const cv = pictureCanvas(host, img);
  try {
    const b = host.getBoundingClientRect();
    const s = budgetSize(b.width, b.height, devicePixelRatio || 1,
      p.maxDpr);
    cv.width = s.width; cv.height = s.height;
    const gl = cv.getContext("webgl2", { premultipliedAlpha: false,
      preserveDrawingBuffer: true });
    if (!gl) throw new Error("WebGL2 is not available");
    const r = solidRenderer(gl);
    r.setBackdrop(img);
    r.draw(0, p);
    if (env.reducedMotion) return { dispose: () => r.dispose() };
    let raf = 0;
    const tick = (now: number) => { r.draw(now / 1000, p);
      raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return { dispose() { cancelAnimationFrame(raf); r.dispose(); } };
  } catch (e) { restore(img, cv); throw e; }
};
