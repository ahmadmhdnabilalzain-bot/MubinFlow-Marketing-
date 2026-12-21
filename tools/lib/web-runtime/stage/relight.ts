// depth-relight: the order's picture, lit from a point, with parallax.
// The depth is the package's recorded stand-in estimate (the middle
// and lower part near, bright parts a little nearer): no model runs on
// the page. A real depth map for the order is a build step of its own.
import { mountRelight, trackPointer } from "@src/depth-relight/src/mount";
import { standInDepth } from "@src/depth-relight/src/depth";
import type { Adapter } from "../core";
import { pictureCanvas, pictureOf, rasterOf, restore } from "./pic";

const LIGHTS = [{ kind: "point" as const, x: 0.3, y: 0.25, z: 0.45,
  colour: [1, 0.93, 0.8] as const, intensity: 1.2, radius: 0.6 }];

export const depthRelight: Adapter = async (host, p) => {
  const img = await pictureOf(host);
  const image = rasterOf(img, 512);
  const depth = await standInDepth.run(image);
  const cv = pictureCanvas(host, img);
  try {
    const r = mountRelight(cv, image, depth, { lights: LIGHTS,
      heightScale: p.heightScale, strength: p.strength, focus: p.focus,
      bump: p.bump, reach: p.reach, soft: p.soft });
    const stop = trackPointer(host, r);
    return { dispose() { stop(); r.stop(); } };
  } catch (e) { restore(img, cv); throw e; }
};
