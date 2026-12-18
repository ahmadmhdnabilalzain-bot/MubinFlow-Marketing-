// The page of the HTML embed: paints once, then turns on drag.
import * as THREE from "three";
import { marketingNormalise } from "../src/controls";
import { marketingSampleDesign } from "../src/design";
import { marketingModel } from "../src/models/index";
import { marketingPaint, marketingStudio } from "../src/stage";

function embed(host: HTMLElement, id: string, raw: Record<string, unknown>) {
  const model = marketingModel(id);
  const tex = new THREE.CanvasTexture(marketingSampleDesign(model.aspect));
  tex.colorSpace = THREE.SRGBColorSpace;
  const canvas = document.createElement("canvas");
  host.appendChild(canvas);
  const st = marketingStudio(canvas, model, tex);
  const s = marketingNormalise(raw);
  const draw = () => {
    const r = host.getBoundingClientRect();
    marketingPaint(st, { width: Math.max(2, Math.round(r.width)),
      height: Math.max(2, Math.round(r.height)), settings: s });
  };
  let down: [number, number] | null = null;
  canvas.addEventListener("pointerdown", (e) => { down = [e.clientX,
    e.clientY]; });
  addEventListener("pointerup", () => { down = null; });
  addEventListener("pointermove", (e) => {
    if (!down) return;
    s["turn"] = Math.max(-180, Math.min(180, Number(s["turn"])
      + (e.clientX - down[0]) * 0.5));
    s["tilt"] = Math.max(-90, Math.min(90, Number(s["tilt"])
      + (e.clientY - down[1]) * 0.3));
    down = [e.clientX, e.clientY];
    draw();
  });
  addEventListener("resize", draw);
  draw();
}
(globalThis as unknown as { MOCKUP: object }).MOCKUP = { embed };
