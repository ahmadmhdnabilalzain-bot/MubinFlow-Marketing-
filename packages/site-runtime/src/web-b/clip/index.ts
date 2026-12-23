// Scroll-scrubbed and click-driven clips for a loaded glTF model:
// morph targets and skinned or node animation, one mixer per model.
// A clip never starts on load. Under reduced motion the model rests
// on frame zero; with no WebGL, data saver or low memory the poster
// in the HTML stays. A clip over ten seconds is refused with a reason.
import { asButton } from "../../fx/paper-fx/events";
import type { AnimationClip, Object3D } from "three";
import type { Env } from "../../capabilities";
import { chooseForm, type Form } from "../../scenes/form";
import { mountBlock, type Block, type Builder } from "../../scenes/mount";
import { disposeTree, sizeOf, BUDGET } from "../../scenes/turntable";
import { fitDistance, withinBudget } from "../../scenes/math";
import {
  MAX_CLIP_SECONDS, mixerFor, pickClip, releaseMixer, type ClipInfo,
} from "./mixer";
import {
  checkTrigger, createScrub, scrollProgress, type Scrub, type Trigger,
} from "./scrub";

export * from "./mixer";
export * from "./scrub";

export interface ClipWant {
  clip?: string; trigger?: string; maxSeconds?: number;
}
export type ClipPlan =
  | { ok: true; form: Form; trigger: Trigger; clip: AnimationClip;
      info: ClipInfo; pinned: boolean }
  | { ok: false; reason: string };

// What this visitor gets: the trigger and clip are checked first, so
// a refusal names its cause whatever the device.
export function planClip(env: Env, clips: AnimationClip[],
  want: ClipWant): ClipPlan {
  const t = checkTrigger(want.trigger);
  if (!t.ok) return t;
  const c = pickClip(clips, want.clip, want.maxSeconds ?? MAX_CLIP_SECONDS);
  if (!c.ok) return c;
  const { form, reason } = chooseForm(env);
  if (form === "static") {
    return { ok: false, reason: `${reason}: poster stays` };
  }
  return { ok: true, form, trigger: t.trigger, clip: c.clip, info: c.info,
    pinned: form === "still" };
}

export interface ClipController extends Scrub {
  plan: Extract<ClipPlan, { ok: true }>;
}

export function createClip(model: Object3D, clips: AnimationClip[],
  env: Env, want: ClipWant): ClipController | { reason: string } {
  const plan = planClip(env, clips, want);
  if (!plan.ok) return { reason: plan.reason };
  const mixer = mixerFor(model);
  const scrub = createScrub(mixer, plan.clip, { still: plan.pinned });
  return { ...scrub, plan,
    dispose: () => { scrub.dispose(); releaseMixer(model); } };
}

export interface ClipOptions extends ClipWant {
  glbUrl: string; maxBytes?: number; dracoPath?: string;
  mode?: "pin" | "pass"; // how scroll maps to progress, default pin
  section?: HTMLElement; // the tall element measured; default the block
  label?: string; // what the click trigger is called, in the page's words
}

export const build: Builder<ClipOptions> = async (ctx, o) => {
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
  const ctl = createClip(gltf.scene, gltf.animations, ctx.env, o);
  if (!("plan" in ctl)) throw new Error(ctl.reason);
  const scene = new THREE.Scene();
  scene.add(gltf.scene, new THREE.AmbientLight(0xffffff, 0.8));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(3, 4, 5);
  scene.add(key);
  const sphere = new THREE.Box3().setFromObject(gltf.scene)
    .getBoundingSphere(new THREE.Sphere());
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 200);
  const fit = (w: number, h: number) => {
    camera.aspect = w / h;
    camera.position.set(0, sphere.radius * 0.2,
      fitDistance(sphere.radius, 35, camera.aspect) * 1.2);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  };
  const unbind = bindTrigger(ctl, ctx.el, o);
  return {
    draw: (f) => {
      if (ctl.plan.trigger === "scroll") ctl.seek(read(ctx.el, o));
      else ctl.step(f.dt);
      ctx.el.dataset.clipProgress = ctl.progress().toFixed(3);
      renderer.render(scene, camera);
    },
    resize: fit,
    dispose: () => { unbind(); ctl.dispose(); disposeTree(scene); },
  };
};

const read = (el: HTMLElement, o: ClipOptions): number => {
  const r = (o.section ?? el).getBoundingClientRect();
  return scrollProgress({ top: r.top, height: r.height },
    el.ownerDocument.defaultView?.innerHeight ?? 1, o.mode ?? "pin");
};

// Click, Enter or Space toggles the goal; the scroll path reads the
// page each frame, so nothing here ever moves the clip at mount. A
// model resting on one frame offers no button.
export function bindTrigger(ctl: ClipController, el: HTMLElement,
  o: Pick<ClipOptions, "label">): () => void {
  if (ctl.plan.trigger !== "click" || ctl.plan.pinned) {
    return () => undefined;
  }
  const unbutton = asButton(el, el.getAttribute("aria-label")
    ?? o.label ?? "Play the animation");
  const on = () => {
    el.setAttribute("aria-pressed", String(ctl.click() > 0.5));
  };
  const key = (e: KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault(); // Space would scroll the page
    if (!e.repeat) on();
  };
  el.addEventListener("click", on);
  el.addEventListener("keydown", key);
  return () => {
    el.removeEventListener("click", on);
    el.removeEventListener("keydown", key);
    unbutton();
  };
}

export const mountClip = (el: HTMLElement, env: Env,
  o: ClipOptions): Block => mountBlock(el, env, o, build, "clip");
