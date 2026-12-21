// An exploded product view on scroll: a multi-part model whose named
// parts slide apart along their own axes as the page scrolls, each
// with a label, and an outline layer that can be switched on. Nothing
// moves on load. Under reduced motion the model rests closed and the
// labels stay up; with no WebGL, data saver or low memory the poster
// in the HTML stays. A model with no named parts is refused.
import { Vector3, type Object3D, type PerspectiveCamera } from "three";
import type { Env } from "../../capabilities";
import { chooseForm, type Form } from "../../scenes/form";
import { mountBlock, type Block, type Builder } from "../../scenes/mount";
import { disposeTree, sizeOf, BUDGET } from "../../scenes/turntable";
import { fitDistance, withinBudget } from "../../scenes/math";
import { scrollProgress } from "../clip/scrub";
import {
  applyExplode, findParts, partProgress, restParts, type Part, type Pose,
} from "./parts";
import {
  createOutline, layoutLabels, mountLabels, type Outline,
} from "./outline";
import { createHover, type Hover } from "./hover";

export * from "./parts";
export * from "./outline";
export * from "./hover";

export interface ExplodeWant extends Pose {
  prefix?: string; outline?: boolean; snap?: boolean; hover?: boolean;
}
export type ExplodePlan =
  | { ok: true; form: Form; parts: Part[]; radius: number; pinned: boolean }
  | { ok: false; reason: string };

// The parts are checked first, so a refusal names its cause whatever
// the device; then the visitor's form.
export function planExplode(env: Env, root: Object3D,
  want: ExplodeWant = {}): ExplodePlan {
  const f = findParts(root, want);
  if (!f.ok) return f;
  const { form, reason } = chooseForm(env);
  if (form === "static") {
    return { ok: false, reason: `${reason}: poster stays` };
  }
  return { ok: true, form, parts: f.parts, radius: f.radius,
    pinned: form === "still" };
}

export interface ExplodeController {
  plan: Extract<ExplodePlan, { ok: true }>; outline: Outline;
  hover: Hover | null;
  seek: (p: number) => void; progress: () => number;
  partProgress: (name: string) => number; dispose: () => void;
}

export function createExplode(root: Object3D, env: Env,
  want: ExplodeWant = {}): ExplodeController | { reason: string } {
  const plan = planExplode(env, root, want);
  if (!plan.ok) return { reason: plan.reason };
  const outline = createOutline(plan.parts, { width: plan.radius * 0.012 });
  outline.set(want.outline === true);
  const hover = want.hover === true ? createHover(plan.parts,
    { pulse: !env.reducedMotion }) : null;
  let at = 0;
  const seek = (p: number) => {
    at = plan.pinned ? 0 : Math.min(1, Math.max(0, Number.isFinite(p) ? p : 0));
    applyExplode(root, plan.parts, plan.radius, at, want);
  };
  return { plan, outline, hover, seek, progress: () => at,
    partProgress: (name) => partProgress(at,
      Math.max(0, plan.parts.findIndex((q) => q.name === name)),
      plan.parts.length, want.stagger),
    dispose: () => { hover?.dispose(); outline.dispose();
      restParts(plan.parts); } };
}

export interface ExplodeOptions extends ExplodeWant {
  glbUrl: string; maxBytes?: number; dracoPath?: string;
  mode?: "pin" | "pass"; section?: HTMLElement;
  onController?: (c: ExplodeController) => void;
}

const read = (el: HTMLElement, o: ExplodeOptions): number => {
  const r = (o.section ?? el).getBoundingClientRect();
  return scrollProgress({ top: r.top, height: r.height },
    el.ownerDocument.defaultView?.innerHeight ?? 1, o.mode ?? "pin");
};

export const build: Builder<ExplodeOptions> = async (ctx, o) => {
  const { THREE, renderer } = ctx;
  const max = o.maxBytes ?? (ctx.form === "phone" ? BUDGET.phone :
    BUDGET.full);
  if (!withinBudget(await sizeOf(o.glbUrl), max)) {
    throw new Error(`model over ${max} bytes`);
  }
  const { GLTFLoader } = await import(
    "three/examples/jsm/loaders/GLTFLoader.js");
  const loader = new GLTFLoader();
  if (o.dracoPath) {
    const { DRACOLoader } = await import(
      "three/examples/jsm/loaders/DRACOLoader.js");
    loader.setDRACOLoader(new DRACOLoader().setDecoderPath(o.dracoPath));
  }
  const gltf = await loader.loadAsync(o.glbUrl);
  const ctl = createExplode(gltf.scene, ctx.env, o);
  if (!("plan" in ctl)) throw new Error(ctl.reason);
  o.onController?.(ctl);
  const scene = new THREE.Scene();
  scene.add(gltf.scene, new THREE.AmbientLight(0xffffff, 0.8));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(3, 4, 5);
  scene.add(key);
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 200);
  const room = ctl.plan.radius * (1 + (o.spread ?? 1));
  const fit = (w: number, h: number) => {
    camera.aspect = w / h;
    camera.position.set(0, room * 0.15, fitDistance(room, 35, camera.aspect));
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  };
  const labels = mountLabels(ctx.el, ctl.plan.parts, ctx.rtl);
  const off = ctl.hover ? wireHover(ctx.el, ctl.hover, camera,
    ctx.env.coarsePointer, () => ctx.size()) : () => {};
  if (ctl.hover) scene.add(ctl.hover.cage);
  return {
    draw: () => {
      ctl.hover?.tick(performance.now() / 1000);
      if (ctl.hover) ctx.el.dataset["hover"] = ctl.hover.current() ?? "";
      ctl.seek(read(ctx.el, o));
      ctx.el.dataset["explodeProgress"] = ctl.progress().toFixed(3);
      ctx.el.dataset["outline"] = String(ctl.outline.visible());
      renderer.render(scene, camera);
      const { w, h } = ctx.size();
      labels.update(layoutLabels(project(ctl, camera, w, h, ctx.rtl),
        w, h, ctx.rtl), shown(ctl));
    },
    resize: fit,
    dispose: () => { off(); labels.dispose(); ctl.dispose();
      disposeTree(scene); },
  };
};

// A mouse hovers; a touch screen taps (a drag is a scroll, not a tap).
function wireHover(el: HTMLElement, h: Hover, camera: PerspectiveCamera,
  touch: boolean, size: () => { w: number; h: number }): () => void {
  const at = (e: PointerEvent): string | null => {
    const r = el.getBoundingClientRect();
    const { w, h: ht } = size();
    return h.pick(((e.clientX - r.left) / (r.width || w)) * 2 - 1,
      -(((e.clientY - r.top) / (r.height || ht)) * 2 - 1), camera);
  };
  let down: { x: number; y: number } | null = null;
  const move = (e: PointerEvent) => { if (!touch) h.set(at(e)); };
  const leave = () => { if (!touch) h.set(null); };
  const dn = (e: PointerEvent) => { down = { x: e.clientX, y: e.clientY }; };
  const up = (e: PointerEvent) => {
    if (touch && down && Math.hypot(e.clientX - down.x,
      e.clientY - down.y) < 10) h.tap(at(e));
    down = null;
  };
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerleave", leave);
  el.addEventListener("pointerdown", dn);
  el.addEventListener("pointerup", up);
  return () => {
    el.removeEventListener("pointermove", move);
    el.removeEventListener("pointerleave", leave);
    el.removeEventListener("pointerdown", dn);
    el.removeEventListener("pointerup", up);
  };
}

const shown = (ctl: ExplodeController): Record<string, number> =>
  Object.fromEntries(ctl.plan.parts.map((p) =>
    [p.name, ctl.plan.pinned ? 1 : ctl.partProgress(p.name)]));

function project(ctl: ExplodeController, camera: PerspectiveCamera, w: number,
  h: number, rtl: boolean) {
  return ctl.plan.parts.map((p) => {
    const v = p.node.getWorldPosition(new Vector3()).project(camera);
    return { name: p.name, text: rtl && p.labelAr ? p.labelAr : p.label,
      x: (v.x + 1) / 2 * w, y: (1 - v.y) / 2 * h };
  });
}

export const mountExplode = (el: HTMLElement, env: Env,
  o: ExplodeOptions): Block => mountBlock(el, env, o, build, "explode");
