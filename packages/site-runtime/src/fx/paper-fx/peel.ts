// Sticker peel. The start edge lifts and folds over as the pointer
// moves away from it. The fold line sits where the pointer is, so the
// angle follows the drag; on release the sticker rests where it was
// let go. Start edge means left in English and right in Arabic.
import type { Env } from "../../capabilities";
import { damp } from "../../interact/math";
import { frameLoop, makeBudget } from "../../interact/budget";
import {
  asButton, ensurePositioned, keyHandler, listen, makeLayer,
} from "./events";
import {
  clamp, isRtl, mirror, polygon, type Pt, type Size,
} from "./geometry";

export const PEEL_MAX = 180;
const SNAP_BELOW = 2;

/** Fold distance from the start edge: as far as the pointer, to half. */
export const foldOf = (dist: number, s: Size): number =>
  clamp(dist, 0, s.w / 2);

/** Peel angle in degrees: 0 flat, 180 folded flat onto the sticker. */
export const peelAngle = (fold: number, s: Size): number =>
  s.w > 0 ? PEEL_MAX * clamp(fold / (s.w / 2), 0, 1) : 0;

/** How far the pointer is from the start edge, left or right. */
export function distFromStart(x: number, left: number, w: number,
  rtl: boolean): number {
  return rtl ? left + w - x : x - left;
}

/** On release the peel stays put, unless it is hardly lifted. */
export function restFold(fold: number, s: Size): number {
  return peelAngle(fold, s) < SNAP_BELOW ? 0 : foldOf(fold, s);
}

export interface PeelShapes { base: Pt[]; flap: Pt[]; angle: number }

/** The sticker that is left, and the folded flap. Both stay inside it. */
export function peelShapes(fold: number, s: Size, rtl: boolean): PeelShapes {
  const f = foldOf(fold, s);
  const angle = peelAngle(f, s);
  const fw = f * Math.sin(angle * Math.PI / 360);
  const tilt = Math.min(fw * 0.08, s.h / 4);
  const base = [{ x: f, y: 0 }, { x: s.w, y: 0 }, { x: s.w, y: s.h },
    { x: f, y: s.h }];
  const flap = [{ x: f, y: 0 }, { x: f + fw, y: tilt },
    { x: f + fw, y: s.h - tilt }, { x: f, y: s.h }];
  return { base: mirror(base, s.w, rtl), flap: mirror(flap, s.w, rtl),
    angle };
}

export interface PeelOptions { dir?: "ltr" | "rtl"; grab?: number }
export interface Peel {
  fold: () => number;
  angle: () => number;
  /** Set the fold in pixels from the start edge, without animation. */
  set: (fold: number) => void;
  toggle: () => void;
  dispose: () => void;
}

const FLAP_CSS = "position:absolute;inset:0;" +
  "background:linear-gradient(105deg,#d9d4c7,#f4f1e8 60%,#c9c3b2);" +
  "filter:drop-shadow(0 2px 3px rgba(0,0,0,.25));";

export function mountPeel(el: HTMLElement, env: Env,
  o: PeelOptions = {}): Peel {
  const rtl = o.dir ? o.dir === "rtl" : isRtl(el);
  const size = (): Size => ({ w: el.offsetWidth, h: el.offsetHeight });
  const flap = makeLayer(FLAP_CSS, "peelFlap");
  ensurePositioned(el);
  el.appendChild(flap);
  const unbutton = asButton(el);
  let fold = 0, goal = 0;
  const draw = () => {
    const sh = peelShapes(fold, size(), rtl);
    el.style.clipPath = polygon(sh.base);
    flap.style.clipPath = polygon(sh.flap);
    el.dataset.peelAngle = sh.angle.toFixed(1);
    el.setAttribute("aria-pressed", String(sh.angle > 90));
  };
  const loop = frameLoop((_, dt) => {
    fold = damp(fold, goal, dt, 70);
    if (Math.abs(fold - goal) < 0.3) fold = goal;
    draw();
    return fold !== goal;
  }, makeBudget(3), () => { fold = goal; draw(); });
  const go = (f: number, now: boolean) => {
    goal = foldOf(f, size());
    if (now || env.reducedMotion) { fold = goal; draw(); }
    else loop.wake();
  };
  const toggle = () => go(goal > 0 ? 0 : size().w / 2, false);
  const off = listen(el, {
    ...dragHandlers(el, env, o.grab ?? 0.4, rtl, size, go,
      () => restFold(fold, size())),
    keydown: keyHandler(toggle, () => go(0, false)),
    click: () => { if (env.reducedMotion) toggle(); },
  });
  draw();
  return {
    fold: () => fold,
    angle: () => peelShapes(fold, size(), rtl).angle,
    set: (f) => go(f, true),
    toggle,
    dispose() {
      loop(); off(); flap.remove(); el.style.clipPath = ""; unbutton();
      delete el.dataset.peelAngle;
    },
  };
}

type Go = (f: number, now: boolean) => void;

/** Pointer drag that starts near the start edge and tracks the pointer. */
function dragHandlers(el: HTMLElement, env: Env, grab: number,
  rtl: boolean, size: () => Size, go: Go, rest: () => number) {
  let id = -1;
  const dist = (e: PointerEvent) => {
    const b = el.getBoundingClientRect();
    return distFromStart(e.clientX, b.left, b.width, rtl);
  };
  const up = (e: PointerEvent) => {
    if (id !== e.pointerId) return;
    id = -1;
    go(rest(), true);
    if (el.hasPointerCapture(e.pointerId)) {
      el.releasePointerCapture(e.pointerId);
    }
  };
  return {
    pointerdown(e: PointerEvent) {
      if (env.reducedMotion || dist(e) > size().w * grab) return;
      id = e.pointerId;
      el.setPointerCapture(id);
    },
    pointermove(e: PointerEvent) {
      if (id === e.pointerId) go(dist(e), true);
    },
    pointerup: up,
    pointercancel: up,
  };
}
