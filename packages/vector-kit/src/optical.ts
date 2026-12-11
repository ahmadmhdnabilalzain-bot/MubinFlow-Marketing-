// Optical corrections. A shape that is measured equal is not seen equal:
// round forms need overshoot, thin strokes need weight at small size,
// sharp joins clog with ink, and a mark centred by its box looks off.
import { type Item, P, massOf } from "./paper";

export type Form = "flat" | "round" | "pointed";

/** Overshoot as a fraction of the height: flat none, round, pointed. */
const OVERSHOOT: Record<Form, number> = {
  flat: 0, round: 0.015, pointed: 0.025,
};

export function overshoot(form: Form, height: number): number {
  return OVERSHOOT[form] * height;
}

/** Stretch a round or pointed form past its alignment lines, both ends. */
export function applyOvershoot(item: Item, form: Form): Item {
  const o = overshoot(form, item.bounds.height);
  const out = item.clone({ insert: false }) as Item;
  if (o === 0) return out;
  const h = item.bounds.height;
  out.scale(1, (h + 2 * o) / h, item.bounds.center);
  return out;
}

/** Measure the overshoot a real font gives its round capital over a flat. */
export function measuredOvershoot(round: Item, flat: Item): number {
  return (round.bounds.height - flat.bounds.height) / 2 /
    flat.bounds.height;
}

/**
 * Stroke weight to draw so the stroke still reads at a small size.
 * `stroke` and `em` share a unit. Below `floorPx` device pixels the stroke
 * is lifted to it; above, thin weights get a light boost that fades out.
 */
export function compensatedStroke(stroke: number, em: number,
  sizePx: number, floorPx = 1): number {
  const px = (stroke / em) * sizePx;
  const floored = Math.max(px, floorPx);
  const boost = px < 2 * floorPx ? 1 + 0.15 * (1 - px / (2 * floorPx)) : 1;
  return Math.max(stroke, (floored * boost * em) / sizePx);
}

/** Horizontals are drawn thinner than verticals to look equal. */
export function horizontalStroke(vertical: number, contrast = 0.9): number {
  return vertical * contrast;
}

export type Corner = { x: number; y: number };

/** Angle at b between the edges to a and to c, in degrees. */
export function cornerAngle(a: Corner, b: Corner, c: Corner): number {
  const v1 = { x: a.x - b.x, y: a.y - b.y };
  const v2 = { x: c.x - b.x, y: c.y - b.y };
  const dot = v1.x * v2.x + v1.y * v2.y;
  const m = Math.hypot(v1.x, v1.y) * Math.hypot(v2.x, v2.y);
  return (Math.acos(Math.max(-1, Math.min(1, dot / m))) * 180) / Math.PI;
}

/**
 * Cut an ink trap into every corner sharper than `maxAngle` of a closed
 * polygon: the point is replaced by a notch of the given depth, so ink
 * pooling at a joint has room. `depth` and `reach` are in drawing units.
 */
export function inkTraps(poly: Corner[], maxAngle = 60, depth = 4,
  reach = 6): Corner[] {
  const out: Corner[] = [];
  const n = poly.length;
  for (let i = 0; i < n; i++) {
    const a = poly[(i + n - 1) % n]!, b = poly[i]!, c = poly[(i + 1) % n]!;
    if (cornerAngle(a, b, c) >= maxAngle) { out.push(b); continue; }
    out.push(...trapAt(a, b, c, depth, reach));
  }
  return out;
}

function toward(from: Corner, to: Corner, d: number): Corner {
  const len = Math.hypot(to.x - from.x, to.y - from.y);
  const t = Math.min(d, len / 3) / len;
  return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t };
}

function trapAt(a: Corner, b: Corner, c: Corner, depth: number,
  reach: number): Corner[] {
  const p = toward(b, a, reach), q = toward(b, c, reach);
  const mid = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
  const dx = mid.x - b.x, dy = mid.y - b.y;
  const len = Math.hypot(dx, dy) || 1;
  const notch = { x: mid.x + (dx / len) * depth,
    y: mid.y + (dy / len) * depth };
  return [p, notch, q];
}

export function polygonArea(poly: Corner[]): number {
  let a = 0;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i]!, q = poly[(i + 1) % poly.length]!;
    a += p.x * q.y - q.x * p.y;
  }
  return Math.abs(a / 2);
}

/**
 * Where the eye puts the centre: between the box centre and the centre of
 * ink, lifted a little (the optical centre sits above the geometric).
 */
export function visualCentre(item: Item, mix = 0.5, lift = 0.01) {
  const m = massOf(item), b = item.bounds;
  return {
    x: b.center.x * (1 - mix) + m.cx * mix,
    y: b.center.y * (1 - mix) + m.cy * mix - lift * b.height,
  };
}

/** Move a mark so its visual centre lands on the target. */
export function centreVisually(item: Item, target: Corner, mix = 0.5,
  lift = 0.01): Item {
  const v = visualCentre(item, mix, lift);
  const out = item.clone({ insert: false }) as Item;
  out.translate(new (P().Point)(target.x - v.x, target.y - v.y));
  return out;
}
