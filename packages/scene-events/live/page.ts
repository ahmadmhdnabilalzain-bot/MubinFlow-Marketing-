// The browser side of the live run and the tests: one tall page with a
// section per event kind, each holding a canvas the look is drawn on.
import { mountEvents, type Binding, type Mounted } from "../src";
import { drawLook, REST, type Params } from "./look";
import { FRAMES, SPECS } from "./specs";

interface Panel { id: string; canvas: HTMLCanvasElement; p: Params;
  frame: number; stages: string[]; m?: Mounted; b?: Binding;
  dirty: boolean }

const panels = new Map<string, Panel>();
const g = globalThis as unknown as Record<string, unknown>;

function paint(pn: Panel): void {
  const c = pn.canvas.getContext("2d")!;
  drawLook(c, pn.p, pn.frame, FRAMES, `${pn.id}  frame ${pn.frame}`);
  pn.dirty = false;
}

function build(): void {
  document.body.style.cssText = "margin:0;background:#0d0d12";
  for (const id of Object.keys(SPECS)) {
    const s = document.createElement("section");
    s.style.cssText = "height:900px;padding-top:120px;"
      + "box-sizing:border-box;display:flex;justify-content:center";
    const canvas = document.createElement("canvas");
    canvas.width = 320; canvas.height = 200; canvas.id = id;
    canvas.style.cssText = "width:320px;height:200px;"
      + "touch-action:pan-y";
    s.appendChild(canvas); document.body.appendChild(s);
    panels.set(id, { id, canvas, p: { ...REST }, frame: 0,
      stages: [], dirty: true });
  }
  const loop = () => {
    panels.forEach(pn => { if (pn.dirty) paint(pn); });
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

const need = (id: string): Panel => panels.get(id)!;

g["P"] = {
  build,
  mount(id: string, env?: Record<string, unknown>) {
    const pn = need(id);
    const target = { setParam(n: string, v: number) {
      pn.p[n] = v; pn.dirty = true; } };
    const spec = SPECS[id]!(n => pn.stages.push(
      `${n}@${Math.round(performance.now())}`));
    if (spec.kind === "scrub") {
      spec.onFrame = i => { pn.frame = i; pn.dirty = true; };
    }
    pn.m = mountEvents(pn.canvas, target, [spec],
      env ? { env } : {});
    pn.b = pn.m.bindings[0]!;
  },
  params: (id: string) => ({ ...need(id).p }),
  frame: (id: string) => need(id).frame,
  stages: (id: string) => need(id).stages.slice(),
  state(id: string) {
    const b = need(id).b as unknown as Record<string, unknown>;
    const pick = ["progress", "level", "active", "index", "time",
      "playing", "stage", "x", "y"];
    return Object.fromEntries(pick.filter(k => k in b)
      .map(k => [k, b[k]]));
  },
  png(id: string) {
    const pn = need(id); paint(pn);
    const k = document.createElement("canvas");
    k.width = 320; k.height = 200;
    const x = k.getContext("2d")!;
    x.fillStyle = "#0d0d12"; x.fillRect(0, 0, 320, 200);
    x.drawImage(pn.canvas, 0, 0);
    return k.toDataURL("image/png");
  },
  box(id: string) {
    const r = need(id).canvas.getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width, h: r.height };
  },
  scrollTo(id: string, frac: number) {
    const r = need(id).canvas.getBoundingClientRect();
    window.scrollTo(0, r.top + window.scrollY - frac * innerHeight);
  },
  env: (id: string) => ({ ...need(id).m!.hub.env }),
};
