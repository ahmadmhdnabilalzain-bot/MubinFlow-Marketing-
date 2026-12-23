// depth-relight: the order's picture, lit by one light (a point, sun
// through a window, or a cone) with parallax. The depth is the build's
// baked file (data-mf-depth, packed in two bytes a pixel) when the
// build made one; otherwise the package's recorded stand-in estimate
// (the middle and lower part near, bright parts a little nearer): no
// model runs on the page.
import { mountRelight, trackPointer } from "@src/depth-relight/src/mount";
import { standInDepth } from "@src/depth-relight/src/depth";
import { lightsOf } from "@src/depth-relight/src/order-light";
import type { DepthMap } from "@src/depth-relight/src/types";
import type { Adapter } from "../core";
import { pictureCanvas, pictureOf, rasterOf, restore } from "./pic";

const BAKED = /^baked\/depth-[0-9a-f]{10}\.png$/;

/** The baked depth file, or null (none written, or it did not load):
 * red is the high byte of the depth, green the low byte. */
async function bakedDepth(host: HTMLElement): Promise<DepthMap | null> {
  const file = host.dataset.mfDepth;
  if (!file || !BAKED.test(file)) return null;
  try {
    const im = new Image();
    im.src = file;
    await im.decode();
    const cv = document.createElement("canvas");
    cv.width = im.naturalWidth; cv.height = im.naturalHeight;
    const cx = cv.getContext("2d", { willReadFrequently: true })!;
    cx.drawImage(im, 0, 0);
    const px = cx.getImageData(0, 0, cv.width, cv.height).data;
    const data = new Float32Array(cv.width * cv.height);
    for (let i = 0; i < data.length; i++)
      data[i] = (px[i * 4]! * 256 + px[i * 4 + 1]!) / 65535;
    return { width: cv.width, height: cv.height, data };
  } catch { return null; }
}

export const depthRelight: Adapter = async (host, p) => {
  const img = await pictureOf(host);
  const image = rasterOf(img, 512);
  const depth = await bakedDepth(host) ?? await standInDepth.run(image);
  const cv = pictureCanvas(host, img);
  try {
    const r = mountRelight(cv, image, depth, { lights: lightsOf(p),
      heightScale: p.heightScale, strength: p.strength, focus: p.focus,
      bump: p.bump, reach: p.reach, soft: p.soft });
    const stop = trackPointer(host, r);
    return { dispose() { stop(); r.stop(); } };
  } catch (e) { restore(img, cv); throw e; }
};
