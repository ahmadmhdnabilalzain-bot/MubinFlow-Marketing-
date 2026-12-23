// A row of items that swell toward the pointer, like a desktop dock.
// Coarse pointers and reduced motion get no magnification; the row is
// plain links. Keyboard focus magnifies the focused item so it reads
// the same without a mouse. Pointer positions are physical, so a
// right-to-left row needs no change.
import type { Env } from "../../capabilities";
import { isRtl, itemsOf, wireKeys } from "./common";
import { watchMotion } from "../../interact/motion";

export interface DockOptions { max?: number; radius?: number }
export interface Dock {
  magnifies: boolean;
  scales: () => number[];
  dispose: () => void;
}

export const dockWanted = (env: Env): boolean =>
  !env.reducedMotion && !env.coarsePointer;

// 1 at or beyond `radius`, `max` at distance 0, smooth in between.
export function dockScale(dist: number, radius: number,
  max: number): number {
  const d = Math.abs(dist);
  if (d >= radius) return 1;
  return 1 + (max - 1) * (Math.cos((d / radius) * Math.PI) + 1) / 2;
}

const centreX = (el: HTMLElement): number => {
  const r = el.getBoundingClientRect();
  return r.left + r.width / 2;
};

function apply(items: HTMLElement[], s: number[]): void {
  items.forEach((el, i) => {
    el.style.transform = `scale(${s[i]!.toFixed(3)})`;
  });
}

export function mountDock(root: HTMLElement, env: Env,
  o: DockOptions = {}): Dock {
  const items = itemsOf(root);
  const max = o.max ?? 1.7, radius = o.radius ?? 140;
  let now = items.map(() => 1);
  const stopKeys = wireKeys(root, items, () => isRtl(root));
  if (!dockWanted(env)) {
    return { magnifies: false, scales: () => now, dispose: stopKeys };
  }
  items.forEach((el) => {
    el.style.transformOrigin = "50% 100%";
    el.style.transition = "transform 120ms ease-out";
  });
  const set = (s: number[]) => { now = s; apply(items, s); };
  let calm = false;
  const move = (e: PointerEvent) => {
    if (calm || e.pointerType === "touch") return;
    set(items.map((el) => dockScale(e.clientX - centreX(el), radius, max)));
  };
  const reset = () => set(items.map(() => 1));
  const focus = (e: FocusEvent) => {
    const at = items.indexOf(e.target as HTMLElement);
    if (at >= 0 && !calm) set(items.map((_, i) => dockScale(i - at, 2, max)));
  };
  root.addEventListener("pointermove", move);
  root.addEventListener("pointerleave", reset);
  root.addEventListener("focusin", focus);
  root.addEventListener("focusout", reset);
  const unwatch = watchMotion(root.ownerDocument?.defaultView, (on) => {
    calm = on; reset();
  });
  return {
    magnifies: true,
    scales: () => now,
    dispose() {
      stopKeys(); unwatch();
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", reset);
      root.removeEventListener("focusin", focus);
      root.removeEventListener("focusout", reset);
      items.forEach((el) => {
        el.style.transform = ""; el.style.transition = "";
        el.style.transformOrigin = "";
      });
    },
  };
}
