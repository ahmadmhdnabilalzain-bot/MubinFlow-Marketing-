// blur-lens-effects and distort-effects: one effect of the family on
// the order's picture, drawn by the layer stack (WebGL2). Without
// WebGL2 the mount refuses and the plain picture stays.
import { mountStack } from "@src/layer-stack/src/mount";
import { registerBlurLens } from "@src/fx-blur-lens/src/register";
import { registerDistort } from "@src/fx-distort/src/effects";
import type { Adapter } from "../core";
import { boxSize, pictureCanvas, pictureOf, restore } from "./pic";

const make = (register: () => unknown): Adapter =>
  async (host, p, env) => {
    const img = await pictureOf(host);
    register();
    const cv = pictureCanvas(host, img);
    const { width, height } = boxSize(host, 1280, 1.5);
    const m = mountStack(cv, { width, height, layers: [{ id: "picture",
      source: { kind: "image", image: img },
      sizing: { fit: "cover" },
      effects: [{ id: p.effect, params: p.params ?? {} }] }] });
    if (m.mode !== "webgl") {
      m.dispose(); restore(img, m.canvas);
      throw new Error(m.reason ?? "the stack did not mount");
    }
    if (env.reducedMotion) m.draw(0); else m.play();
    return { dispose: () => m.dispose() };
  };
export const blurLens = make(registerBlurLens);
export const distortFx = make(registerDistort);
