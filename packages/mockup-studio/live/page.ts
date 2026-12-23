// Runs inside the page: mounts a model and paints settings.
import * as THREE from "three";
import { marketingNormalise } from "../src/controls";
import { marketingSampleDesign } from "../src/design";
import { marketingModel } from "../src/models/index";
import { marketingDispose, marketingPaint, marketingStudio, type Studio }
  from "../src/stage";

let studio: Studio | null = null;
let current = "";

function open(id: string) {
  if (studio) marketingDispose(studio);
  const model = marketingModel(id);
  const canvas = document.createElement("canvas");
  const tex = new THREE.CanvasTexture(marketingSampleDesign(model.aspect));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  studio = marketingStudio(canvas, model, tex);
  current = id;
  return studio;
}

/** One picture: model, settings, size. Returns a data URL. */
export function shoot(id: string, raw: Record<string, unknown>,
  width: number, height: number, type = "image/png"): string {
  const st = studio && current === id ? studio : open(id);
  marketingPaint(st, { width, height,
    settings: marketingNormalise(raw) });
  return st.renderer.domElement.toDataURL(type, 0.92);
}

(globalThis as unknown as { LIVE: object }).LIVE = { shoot };
