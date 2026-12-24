// The web globe: a dotted globe turned toward the UAE with arcs and
// pins, drawn on a 2D canvas with no WebGL. The still form is the flat
// map (uae-map.ts): it is what reduced motion, data saver, low memory
// and a browser without canvas get, and it is already in the page
// before any script runs. Right to left changes the words only.
import {
  nextFrame, stopFrame,
} from "../../../../../tools/lib/governor.mjs";
import type { Env } from "../../capabilities";
import { EMIRATE_PINS, flatMapSvg, mapLabel, type Lang } from "./uae-map";
import { paint, type PaintOptions } from "./paint";
import { viewAt, type CameraOptions } from "./view";
import type { View } from "./geo";

export interface GlobeOptions {
  lang: Lang; pins: readonly string[]; arcs: readonly string[];
  labels: boolean; zoom: number; tilt: number; sway: number;
  period: number; lift: number; delay: number; duration: number;
  stagger: number; ink: string; accent: string; pin: string;
}

/** The default scene: the seven emirates, each with a pin, and the two
 * longest runs out of Dubai drawn as arcs. */
export const DEFAULTS: GlobeOptions = {
  lang: "en", pins: EMIRATE_PINS,
  arcs: ["dubai>abu-dhabi", "dubai>ras-al-khaimah"], labels: true,
  zoom: 1, tilt: 14, sway: 4, period: 24000, lift: 0.8, delay: 300,
  duration: 1400, stagger: 500, ink: "#8aa0b8", accent: "#f2b84b",
  pin: "#ffffff",
};

export type Form = "globe" | "still";
export interface FormChoice { form: Form; reason: string }

export function chooseGlobeForm(env: Env, canvas: boolean): FormChoice {
  if (env.reducedMotion) return { form: "still", reason: "reduced motion" };
  if (env.saveData) return { form: "still", reason: "data saver" };
  if (env.lowMemory) return { form: "still", reason: "low memory" };
  if (!canvas) return { form: "still", reason: "no canvas" };
  return { form: "globe", reason: "motion allowed" };
}

export interface GlobeHandle {
  form: () => Form; reason: () => string; frames: () => number;
  view: () => View | null; dispose: () => void;
}

const cameraOf = (o: GlobeOptions): CameraOptions => ({
  cities: [...o.pins, ...o.arcs.flatMap((a) => a.split(">")
    .map((s) => s.trim()))], zoom: o.zoom, tilt: o.tilt, sway: o.sway,
  period: o.period });

const paintOf = (o: GlobeOptions): PaintOptions => ({ ...o,
  timing: { delay: o.delay, duration: o.duration, stagger: o.stagger } });

/** The flat map at the size of its box, made again when that changes. */
function still(el: HTMLElement, o: GlobeOptions): () => void {
  const make = () => {
    el.innerHTML = flatMapSvg({ w: Math.max(240, el.clientWidth || 800),
      h: Math.max(160, el.clientHeight || 520), lang: o.lang, pins: o.pins,
      arcs: o.arcs, labels: o.labels });
  };
  make();
  if (typeof ResizeObserver === "undefined") return () => undefined;
  let width = el.clientWidth;
  const ro = new ResizeObserver(() => {
    if (el.clientWidth !== width) { width = el.clientWidth; make(); }
  });
  ro.observe(el);
  return () => ro.disconnect();
}

/** Mounts the globe in `el`, or the flat map where motion is not
 * wanted. The page keeps the flat map until the globe has drawn. */
export function mountGlobe(
  el: HTMLElement, env: Env, opts: Partial<GlobeOptions> = {},
): GlobeHandle {
  const o: GlobeOptions = { ...DEFAULTS, ...opts };
  const canvas = el.ownerDocument.createElement("canvas");
  const g = canvas.getContext?.("2d") ?? null;
  const choice = chooseGlobeForm(env, g !== null);
  el.dataset.block = "globe";
  el.dataset.form = choice.form;
  el.setAttribute("role", "img");
  el.setAttribute("aria-label", mapLabel(o.lang));
  if (choice.form === "still" || g === null) {
    const stop = still(el, o);
    return { form: () => "still", reason: () => choice.reason,
      frames: () => 0, view: () => null, dispose: stop };
  }
  return run(el, canvas, g, env, o, choice);
}

function run(el: HTMLElement, canvas: HTMLCanvasElement,
  g: CanvasRenderingContext2D, env: Env, o: GlobeOptions,
  choice: FormChoice): GlobeHandle {
  const st = { frames: 0, gone: false, visible: true, t0: 0,
    raf: 0, view: null as View | null };
  const dpr = Math.min(2, env.dpr || 1);
  const size = () => ({ w: Math.max(1, el.clientWidth),
    h: Math.max(1, el.clientHeight || el.clientWidth * 0.65) });
  const fit = () => { const s = size();
    canvas.width = s.w * dpr; canvas.height = s.h * dpr;
    canvas.style.cssText = "width:100%;height:100%;display:block";
    g.setTransform(dpr, 0, 0, dpr, 0, 0); };
  const doc = el.ownerDocument;
  const shown = () => st.visible && !doc.hidden;
  // Off screen or in a hidden tab no frame is asked for at all; the
  // observers and the tab's visibility call `kick` to start again.
  const tick = (now: number) => {
    st.raf = 0;
    if (st.gone || !shown()) return;
    if (!st.t0) st.t0 = now;
    const box = size();
    const ms = now - st.t0;
    st.view = viewAt(cameraOf(o), box, ms);
    paint(g, box, st.view, paintOf(o), ms);
    st.frames++;
    el.dataset.frames = String(st.frames);
    st.raf = nextFrame(tick);
  };
  const kick = () => {
    if (!st.gone && !st.raf && shown()) st.raf = nextFrame(tick);
  };
  fit();
  el.replaceChildren(canvas);
  const ro = typeof ResizeObserver === "undefined" ? null :
    new ResizeObserver(fit);
  ro?.observe(el);
  const io = typeof IntersectionObserver === "undefined" ? null :
    new IntersectionObserver((e) => {
      st.visible = e.some((x) => x.isIntersecting); kick(); });
  io?.observe(el);
  doc.addEventListener("visibilitychange", kick);
  kick();
  return { form: () => "globe", reason: () => choice.reason,
    frames: () => st.frames, view: () => st.view,
    dispose: () => { st.gone = true; stopFrame(st.raf);
      doc.removeEventListener("visibilitychange", kick);
      ro?.disconnect(); io?.disconnect(); } };
}
