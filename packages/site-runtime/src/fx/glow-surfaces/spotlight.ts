// Pointer spotlight: a soft light that follows the pointer inside a
// card. Only CSS custom properties are written; the card's own CSS
// paints the radial gradient. Reduced motion and touch screens get
// one still light at a fixed spot, with no listeners.
import type { Env } from "../../capabilities";
import { clamp, type Box } from "../../interact/math";
import { watchMotion } from "../../interact/motion";

export interface GlowPoint { x: number; y: number }
export const STILL_SPOT: GlowPoint = { x: 30, y: 20 };

// Pointer position inside the box as percentages, held in 0..100.
export function spotlightPoint(p: GlowPoint, box: Box): GlowPoint {
  if (box.width <= 0 || box.height <= 0) return { ...STILL_SPOT };
  return {
    x: clamp((p.x - box.left) / box.width * 100, 0, 100),
    y: clamp((p.y - box.top) / box.height * 100, 0, 100),
  };
}

export type SpotlightVars = {
  "--spot-x": string; "--spot-y": string; "--spot-on": string;
};
export function spotlightVars(pt: GlowPoint, on: boolean): SpotlightVars {
  return { "--spot-x": `${pt.x.toFixed(1)}%`,
    "--spot-y": `${pt.y.toFixed(1)}%`, "--spot-on": on ? "1" : "0" };
}

export const spotlightLive = (env: Env): boolean =>
  !env.reducedMotion && !env.coarsePointer;

export interface Surface { dispose: () => void; live: boolean }

function write(el: HTMLElement, v: Record<string, string>) {
  for (const k of Object.keys(v)) el.style.setProperty(k, v[k]!);
}
const clearVars = (el: HTMLElement, v: Record<string, string>) => {
  for (const k of Object.keys(v)) el.style.removeProperty(k);
};

export function mountSpotlight(el: HTMLElement, env: Env,
  radius = 220): Surface {
  const still = spotlightVars(STILL_SPOT, true);
  el.style.setProperty("--spot-r", `${radius}px`);
  if (!spotlightLive(env)) {
    write(el, still);
    return { live: false, dispose() {
      clearVars(el, still); el.style.removeProperty("--spot-r");
    } };
  }
  const idle = spotlightVars(STILL_SPOT, false);
  write(el, idle);
  let calm = false;
  const move = (e: PointerEvent) => {
    if (calm || e.pointerType === "touch") return;
    const pt = spotlightPoint({ x: e.clientX, y: e.clientY },
      el.getBoundingClientRect());
    write(el, spotlightVars(pt, true));
  };
  const leave = () => write(el, { ...(calm ? still : idle) });
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerleave", leave);
  const unwatch = watchMotion(el.ownerDocument?.defaultView, (on) => {
    calm = on; leave();
  });
  return { live: true, dispose() {
    unwatch();
    el.removeEventListener("pointermove", move);
    el.removeEventListener("pointerleave", leave);
    clearVars(el, idle); el.style.removeProperty("--spot-r");
  } };
}
