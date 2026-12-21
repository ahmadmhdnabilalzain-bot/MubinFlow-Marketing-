// Page script for the web-b strands browser test. Real three.js on a
// real (software) GPU, through our own mountStrands.
import { mountStrands, type StrandsHandle } from "../src/web-b/strands";
import type { Env } from "../src/capabilities";

const DESK: Env = { reducedMotion: false, coarsePointer: false,
  saveData: false, webgl: true, lowMemory: false, width: 1024, dpr: 1 };
let mounted: StrandsHandle | null = null;

function host(w = 640, h = 400): HTMLElement {
  const el = document.createElement("div");
  el.id = "stage";
  el.style.cssText = `position:relative;width:${w}px;height:${h}px;` +
    "background:#1b1411";
  document.body.replaceChildren(el);
  return el;
}

const API = {
  mount(env: Partial<Env> = {}, want: object = {}) {
    mounted?.dispose();
    const el = host();
    mounted = mountStrands(el, { ...DESK, ...env }, want);
    return mounted && { form: el.dataset["strands"],
      count: mounted.plan.count, points: mounted.plan.points,
      canvases: el.querySelectorAll("canvas").length };
  },
  mountNone(env: Partial<Env>) {
    mounted?.dispose();
    const el = host();
    const m = mountStrands(el, { ...DESK, ...env });
    return { handle: m === null, canvases: el.querySelectorAll("canvas")
      .length, form: el.dataset["strands"] ?? null };
  },
  frames: () => mounted?.frames() ?? -1,
  lengthError: () => mounted?.lengthError() ?? -1,
  // The mean tip height of every strand, to show the field moved.
  tipSum() {
    const f = mounted!.field; let sum = 0;
    for (let i = 0; i < f.count; i++) {
      const at = (i * f.points + f.points - 1) * 3;
      sum += f.pos[at]! + f.pos[at + 2]!;
    }
    return sum / f.count;
  },
  dispose() { mounted?.dispose(); mounted = null;
    return document.querySelectorAll("canvas").length; },
};
(window as unknown as { __st: typeof API }).__st = API;
