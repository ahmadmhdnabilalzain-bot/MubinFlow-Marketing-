// cloth-layer: the order's picture hung as cloth.
import { mountCloth, trackPointer } from "@src/cloth-layer/src/mount";
import type { Adapter } from "../core";
import { pictureCanvas, pictureOf, rasterOf, restore } from "./pic";

export const clothLayer: Adapter = async (host, p, env) => {
  const img = await pictureOf(host);
  const tex = rasterOf(img, 320);
  const cv = pictureCanvas(host, img);
  try {
    const layer = mountCloth(cv, tex, { reducedMotion: env.reducedMotion,
      cloth: { cols: p.cols, rows: p.rows, width: tex.width,
        height: tex.height, pins: p.pins, gravity: p.gravity,
        slack: p.slack, damping: p.damping,
        wind: { x: 1.2, z: 0.6, gust: 0.5, pace: 1.2 } } });
    const stop = trackPointer(host, layer);
    return { dispose() { stop(); layer.stop(); } };
  } catch (e) { restore(img, cv); throw e; }
};
