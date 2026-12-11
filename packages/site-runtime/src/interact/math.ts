// Small pure helpers shared by the interaction blocks.
export interface Box {
  left: number; top: number; width: number; height: number;
}
export interface Vec { x: number; y: number }

export const clamp = (v: number, lo: number, hi: number): number =>
  Math.min(hi, Math.max(lo, v));

// Frame-rate independent easing: `halfLife` is the time in ms in which
// the gap to the target halves.
export function damp(cur: number, target: number, dt: number,
  halfLife: number): number {
  return target + (cur - target) * Math.pow(0.5, dt / halfLife);
}

// How far a magnetic target is pulled toward the pointer. Zero outside
// the radius; grows to `strength` of the gap at the centre.
export function magnetPull(p: Vec, box: Box, radius: number,
  strength: number): Vec {
  const cx = box.left + box.width / 2, cy = box.top + box.height / 2;
  const dx = p.x - cx, dy = p.y - cy;
  const reach = radius + Math.max(box.width, box.height) / 2;
  const d = Math.hypot(dx, dy);
  if (d >= reach) return { x: 0, y: 0 };
  const k = strength * (1 - d / reach);
  return { x: dx * k, y: dy * k };
}

// Tilt of a card toward the pointer, in degrees. The pointer at the
// centre gives no tilt; at an edge, `max`. Positive rotateX tips the
// top away, so a pointer near the top gives a positive angle.
export function tiltAngles(p: Vec, box: Box, max: number): Vec {
  const nx = clamp((p.x - box.left) / box.width * 2 - 1, -1, 1);
  const ny = clamp((p.y - box.top) / box.height * 2 - 1, -1, 1);
  return { x: -ny * max, y: nx * max };
}

// Progress 0..1 of settled items. An empty list counts as finished.
export const progressOf = (settled: number, total: number): number =>
  total <= 0 ? 1 : clamp(settled / total, 0, 1);

// A percentage formatted for the page's locale. Gulf Arabic pages
// normally keep Western digits, so Arabic-Indic digits are opt-in.
export function formatPercent(frac: number, locale: string,
  arabicIndic = false): string {
  const n = Math.round(clamp(frac, 0, 1) * 100);
  try {
    const tag = arabicIndic ? `${locale}-u-nu-arab` : locale;
    return new Intl.NumberFormat(tag, { style: "percent",
      maximumFractionDigits: 0 }).format(n / 100);
  } catch { return `${n}%`; }
}
