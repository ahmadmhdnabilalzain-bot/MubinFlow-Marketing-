// A custom cursor: a ring that follows the pointer, grows over links
// and pulls magnetic targets toward it. The native cursor is never
// hidden, so if this fails the page still has a cursor. Not mounted
// for reduced motion or touch screens (returns null).
import type { Env } from "../capabilities";
import { isRtl } from "../capabilities";
import { frameLoop, makeBudget } from "./budget";
import { damp, magnetPull, type Vec } from "./math";
import { watchMotion } from "./motion";

export interface CursorOptions {
  magnetSelector?: string;
  hoverSelector?: string;
  radius?: number;
  strength?: number;
}
export interface Cursor { dispose: () => void; slow: () => boolean }

const CSS = "position:fixed;inset:0 auto auto 0;inline-size:2rem;" +
  "block-size:2rem;margin:-1rem 0 0 -1rem;border:2px solid currentColor;" +
  "border-radius:50%;pointer-events:none;z-index:2147483000;" +
  "transition:scale .2s,opacity .2s;opacity:0;mix-blend-mode:difference;" +
  "color:#fff";

export const cursorWanted = (env: Env): boolean =>
  !env.reducedMotion && !env.coarsePointer;

export function mountCursor(env: Env, o: CursorOptions = {},
  doc: Document = document): Cursor | null {
  if (!cursorWanted(env)) return null;
  const magnetSel = o.magnetSelector ?? "[data-magnetic]";
  const hoverSel = o.hoverSelector ?? "a,button,[data-cursor]";
  const radius = o.radius ?? 60, strength = o.strength ?? 0.35;
  const ring = doc.createElement("div");
  ring.setAttribute("aria-hidden", "true");
  ring.className = "mf-cursor";
  ring.style.cssText = CSS;
  doc.body.append(ring);
  const rtl = isRtl(doc.documentElement);
  const target: Vec = { x: 0, y: 0 }, pos: Vec = { x: 0, y: 0 };
  const pulled = new Set<HTMLElement>();
  let seen = false, slow = false, calm = false;
  const loop = frameLoop((_, dt) => {
    pos.x = damp(pos.x, target.x, dt, 40);
    pos.y = damp(pos.y, target.y, dt, 40);
    ring.style.transform = `translate(${pos.x}px,${pos.y}px)`;
    return Math.hypot(pos.x - target.x, pos.y - target.y) > 0.1;
  }, makeBudget(3), () => { slow = true; });
  const pull = (p: Vec) => {
    doc.querySelectorAll<HTMLElement>(magnetSel).forEach((el) => {
      const m = magnetPull(p, el.getBoundingClientRect(), radius, strength);
      el.style.transform = m.x || m.y ?
        `translate(${m.x}px,${m.y}px)` : "";
      if (m.x || m.y) pulled.add(el); else pulled.delete(el);
    });
  };
  const move = (e: PointerEvent) => {
    if (calm || e.pointerType === "touch") return;
    target.x = e.clientX; target.y = e.clientY;
    if (!seen) { pos.x = target.x; pos.y = target.y; seen = true; }
    ring.style.opacity = "1";
    ring.style.scale = (e.target as Element).closest?.(hoverSel) ? "1.8" : "1";
    if (!slow) pull(target);
    loop.wake();
  };
  const leave = () => { ring.style.opacity = "0"; };
  doc.addEventListener("pointermove", move, { passive: true });
  doc.documentElement.addEventListener("pointerleave", leave);
  ring.dataset.dir = rtl ? "rtl" : "ltr";
  const unwatch = watchMotion(doc.defaultView, (on) => {
    calm = on;
    if (!on) return;
    ring.style.opacity = "0"; seen = false;
    pulled.forEach((el) => { el.style.transform = ""; });
    pulled.clear();
  });
  return {
    slow: () => slow,
    dispose() {
      loop(); unwatch();
      doc.removeEventListener("pointermove", move);
      doc.documentElement.removeEventListener("pointerleave", leave);
      pulled.forEach((el) => { el.style.transform = ""; });
      ring.remove();
    },
  };
}
