// Glare: a band of light that sweeps across a card from the side the
// pointer came in by. Only custom properties are written.
import type { Env } from "../../capabilities";
import type { Box } from "../../interact/math";
import { watchMotion } from "../../interact/motion";
import { spotlightLive, type GlowPoint, type Surface } from "./spotlight";

export type Edge = "top" | "right" | "bottom" | "left";

// The edge the pointer is nearest to: where it came in.
export function entryEdge(p: GlowPoint, box: Box): Edge {
  const dx = (p.x - box.left) / Math.max(1, box.width) - 0.5;
  const dy = (p.y - box.top) / Math.max(1, box.height) - 0.5;
  if (Math.abs(dx) > Math.abs(dy)) return dx < 0 ? "left" : "right";
  return dy < 0 ? "top" : "bottom";
}

// Gradient angle (deg) for a band that travels away from `edge`.
const ANGLE: Record<Edge, number> = { top: 180, right: 270,
  bottom: 0, left: 90 };
export const glareAngle = (e: Edge): number => ANGLE[e];

// The band rests off the card at -30% and sweeps to 130%.
export type GlareVars = { "--glare-angle": string;
  "--glare-from": string; "--glare-on": string };

export function glareVars(edge: Edge, on: boolean): GlareVars {
  return { "--glare-angle": `${glareAngle(edge)}deg`,
    "--glare-from": on ? "130%" : "-30%",
    "--glare-on": on ? "1" : "0" };
}

// The still position shown for reduced motion and touch screens: the
// band parked part-way over the top-left, faint, never animated.
export const STILL_GLARE = { "--glare-angle": "135deg",
  "--glare-from": "10%", "--glare-on": "0.5" };

export function mountGlare(el: HTMLElement, env: Env): Surface {
  const names = Object.keys(STILL_GLARE);
  const clear = () => [...names, "transition"]
    .forEach((k) => el.style.removeProperty(k));
  if (!spotlightLive(env)) {
    for (const k of names) el.style.setProperty(k,
      (STILL_GLARE as Record<string, string>)[k]!);
    return { live: false, dispose: clear };
  }
  const set = (v: Record<string, string>) => {
    for (const k of Object.keys(v)) el.style.setProperty(k, v[k]!);
  };
  set({ ...glareVars("top", false) });
  let calm = false;
  const enter = (e: PointerEvent) => {
    if (calm || e.pointerType === "touch") return;
    const edge = entryEdge({ x: e.clientX, y: e.clientY },
      el.getBoundingClientRect());
    el.style.setProperty("transition", "none");
    set({ ...glareVars(edge, false) });
    void el.offsetWidth;
    el.style.removeProperty("transition");
    set({ ...glareVars(edge, true) });
  };
  const leave = () => { if (!calm) set({ "--glare-on": "0" }); };
  el.addEventListener("pointerenter", enter);
  el.addEventListener("pointerleave", leave);
  const unwatch = watchMotion(el.ownerDocument?.defaultView, (on) => {
    calm = on;
    set(on ? { ...STILL_GLARE } : { ...glareVars("top", false) });
  });
  return { live: true, dispose() {
    unwatch();
    el.removeEventListener("pointerenter", enter);
    el.removeEventListener("pointerleave", leave);
    clear();
  } };
}
