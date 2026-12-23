// Pointer and keyboard on the badge. A drag holds it; letting go while
// the pointer is still moving throws it at the pointer's speed.
import type { View } from "./badge";
import type { Rig } from "./rig";

/** Sideways push for a key; 0 means the key does nothing. */
export function keyPush(key: string): number {
  if (key === "ArrowLeft") return -2;
  if (key === "ArrowRight") return 2;
  return key === "Enter" || key === " " ? 2.5 : 0;
}

/** A release counts as a throw only if the pointer moved a moment ago. */
export const isThrow = (releaseAt: number, lastMoveAt: number) =>
  releaseAt - lastMoveAt < 80;

export function wireBadge(badge: HTMLElement, host: HTMLElement, view: View,
  rig: Rig, wake: () => void): () => void {
  const world = (e: PointerEvent) => {
    const r = host.getBoundingClientRect();
    return { x: (e.clientX - r.left - view.ox) / view.scale,
      y: -(e.clientY - r.top - view.oy) / view.scale };
  };
  let last = { x: 0, y: 0, t: 0 }, vel = { x: 0, y: 0 };
  const on: [string, (e: never) => void][] = [
    ["pointerdown", (e: PointerEvent) => {
      badge.setPointerCapture(e.pointerId);
      const p = world(e);
      rig.grab(p.x, p.y);
      last = { ...p, t: e.timeStamp }; vel = { x: 0, y: 0 }; wake();
    }],
    ["pointermove", (e: PointerEvent) => {
      if (!rig.dragging) return;
      const p = world(e), dt = Math.max(1, e.timeStamp - last.t) / 1000;
      vel = { x: (p.x - last.x) / dt, y: (p.y - last.y) / dt };
      last = { ...p, t: e.timeStamp };
      rig.drag(p.x, p.y);
    }],
    ["pointerup", (e: PointerEvent) => {
      if (!rig.dragging) return;
      if (isThrow(e.timeStamp, last.t)) rig.throwAt(vel.x, vel.y);
      else rig.release();
      wake();
    }],
    ["keydown", (e: KeyboardEvent) => {
      const dx = keyPush(e.key);
      if (!dx) return;
      e.preventDefault(); rig.nudge(dx); wake();
    }],
  ];
  on.push(["pointercancel", on[2]![1]]);
  for (const [t, f] of on) badge.addEventListener(t, f as EventListener);
  return () => {
    for (const [t, f] of on) badge.removeEventListener(t, f as EventListener);
  };
}
