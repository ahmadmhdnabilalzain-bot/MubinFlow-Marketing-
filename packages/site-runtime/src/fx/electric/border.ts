// An electric border: a rounded box whose edge ripples with current.
import type { Pt } from "./bolt";
import { outlinePoints } from "./outline";

// A rounded rectangle as a polygon, corners cut into arcs.
export function roundedRect(w: number, h: number, radius: number): Pt[] {
  const r = Math.max(0, Math.min(radius, w / 2, h / 2));
  const corner = (cx: number, cy: number, a0: number): Pt[] =>
    Array.from({ length: 7 }, (_, i) => {
      const a = a0 + (i / 6) * (Math.PI / 2);
      return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
    });
  return [...corner(w - r, r, -Math.PI / 2), ...corner(w - r, h - r, 0),
    ...corner(r, h - r, Math.PI / 2), ...corner(r, r, Math.PI)];
}

export function borderPoints(w: number, h: number, radius: number,
  seed: number, t: number, amp: number, step = 6): Pt[] {
  return outlinePoints(roundedRect(w, h, radius), seed, t, amp, step, true);
}
