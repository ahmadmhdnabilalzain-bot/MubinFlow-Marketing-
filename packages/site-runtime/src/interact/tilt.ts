// A card that tips toward the pointer, with a soft highlight. For
// reduced motion and touch screens the card stays flat and still.
// Pointer coordinates are physical, so a mirrored (Arabic) layout
// needs no change.
import type { Env } from "../capabilities";
import { frameLoop, makeBudget } from "./budget";
import { damp, tiltAngles, type Vec } from "./math";
import { watchMotion } from "./motion";

export interface TiltOptions { max?: number; perspective?: number }
export interface Tilt { dispose: () => void; slow: () => boolean }

export const tiltWanted = (env: Env): boolean =>
  !env.reducedMotion && !env.coarsePointer;

export function mountTilt(el: HTMLElement, env: Env,
  o: TiltOptions = {}): Tilt | null {
  if (!tiltWanted(env)) return null;
  const max = o.max ?? 8, persp = o.perspective ?? 800;
  const goal: Vec = { x: 0, y: 0 }, now: Vec = { x: 0, y: 0 };
  let hover = false, slow = false, calm = false;
  el.style.willChange = "transform";
  const loop = frameLoop((_, dt) => {
    if (calm) return false;
    now.x = damp(now.x, goal.x, dt, 60);
    now.y = damp(now.y, goal.y, dt, 60);
    el.style.transform = `perspective(${persp}px) ` +
      `rotateX(${now.x.toFixed(2)}deg) rotateY(${now.y.toFixed(2)}deg)`;
    return hover || Math.abs(now.x) + Math.abs(now.y) > 0.02;
  }, makeBudget(3), () => { slow = true; });
  const move = (e: PointerEvent) => {
    if (calm || slow || e.pointerType === "touch") return;
    hover = true;
    const r = el.getBoundingClientRect();
    const t = tiltAngles({ x: e.clientX, y: e.clientY }, r, max);
    goal.x = t.x; goal.y = t.y;
    const px = ((e.clientX - r.left) / r.width) * 100;
    el.style.setProperty("--tilt-x", `${px}%`);
    loop.wake();
  };
  const leave = () => { hover = false; goal.x = 0; goal.y = 0; loop.wake(); };
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerleave", leave);
  const unwatch = watchMotion(el.ownerDocument?.defaultView, (on) => {
    calm = on;
    if (!on) return;
    hover = false; goal.x = 0; goal.y = 0; now.x = 0; now.y = 0;
    el.style.transform = ""; el.style.removeProperty("--tilt-x");
  });
  return {
    slow: () => slow,
    dispose() {
      loop(); unwatch();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      el.style.transform = "";
      el.style.willChange = "";
      el.style.removeProperty("--tilt-x");
    },
  };
}
