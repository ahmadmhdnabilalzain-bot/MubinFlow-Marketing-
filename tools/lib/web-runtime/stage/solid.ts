// sdf-solid: a raymarched solid over the order's picture.
import {
  ratio,
} from "../../governor.mjs";
import { solidRenderer } from "@src/sdf-solids/src/render";
import { budgetSize } from "@src/sdf-solids/src/budget";
import type { Adapter } from "../core";
import { onContextLost, releaseGl, visibleFrames } from "./life";
import { pictureCanvas, pictureOf, restore } from "./pic";

export const sdfSolid: Adapter = async (host, p, env) => {
  const img = await pictureOf(host);
  const cv = pictureCanvas(host, img);
  try {
    const b = host.getBoundingClientRect();
    const s = budgetSize(b.width, b.height,
      ratio(2), Math.min(p.maxDpr, 2));
    cv.width = s.width; cv.height = s.height;
    const gl = cv.getContext("webgl2", { premultipliedAlpha: false,
      preserveDrawingBuffer: true });
    if (!gl) throw new Error("WebGL2 is not available");
    const r = solidRenderer(gl);
    r.setBackdrop(img);
    r.draw(0, p);
    if (env.reducedMotion) {
      return { dispose() { r.dispose(); releaseGl(cv); } };
    }
    const stop = visibleFrames(host, (now) => r.draw(now / 1000, p));
    // A lost context hands the plain picture back.
    const off = onContextLost(cv, () => { stop(); restore(img, cv); });
    return { dispose() { stop(); off(); r.dispose(); releaseGl(cv); } };
  } catch (e) { releaseGl(cv); restore(img, cv); throw e; }
};
