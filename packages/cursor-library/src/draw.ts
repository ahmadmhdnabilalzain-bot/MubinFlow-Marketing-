// Drawing helpers on a 2D canvas context, shared by the cursors.
import { TAU, rgba } from "./math";

export type G = CanvasRenderingContext2D;
export const MONO = "11px ui-monospace,SFMono-Regular,Menlo,monospace";

/** A four-point sparkle: long points up, down, left, right. */
export function star4(g: G, x: number, y: number, r: number,
  rot = 0, pinch = 0.18): void {
  g.save(); g.translate(x, y); g.rotate(rot); g.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    const b = a + Math.PI / 4;
    g.lineTo(Math.cos(b) * r * pinch, Math.sin(b) * r * pinch);
  }
  g.closePath(); g.restore();
}

export function glow(g: G, x: number, y: number, r: number,
  hex: string, a: number): void {
  const k = g.createRadialGradient(x, y, 0, x, y, r);
  k.addColorStop(0, rgba(hex, a)); k.addColorStop(1, rgba(hex, 0));
  g.fillStyle = k; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
}

export function dot(g: G, x: number, y: number, r: number,
  fill: string): void {
  g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
}

export function line(g: G, x0: number, y0: number, x1: number, y1: number,
  stroke: string, w = 1): void {
  g.strokeStyle = stroke; g.lineWidth = w; g.beginPath();
  g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
}

/** A rounded box, square where the browser has no `roundRect`. */
export function box(g: G, x: number, y: number, w: number, h: number,
  r: number): void {
  if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h);
}

/** A pill label with monospace text; (x, y) is its top left. */
export function tag(g: G, text: string, x: number, y: number,
  bg: string, fg: string): number {
  g.font = MONO;
  const w = Math.ceil(g.measureText(text).width) + 12;
  g.fillStyle = bg; g.beginPath();
  box(g, x, y, w, 18, 4); g.fill();
  g.fillStyle = fg; g.textBaseline = "middle";
  g.fillText(text, x + 6, y + 9.5);
  return w;
}

export function heartPath(g: G, x: number, y: number, s: number): void {
  g.beginPath(); g.moveTo(x, y + s * 0.35);
  g.bezierCurveTo(x - s * 0.1, y - s * 0.1, x - s * 0.62, y - s * 0.1,
    x - s * 0.5, y + s * 0.3);
  g.bezierCurveTo(x - s * 0.42, y + s * 0.6, x - s * 0.1, y + s * 0.75,
    x, y + s * 0.95);
  g.bezierCurveTo(x + s * 0.1, y + s * 0.75, x + s * 0.42, y + s * 0.6,
    x + s * 0.5, y + s * 0.3);
  g.bezierCurveTo(x + s * 0.62, y - s * 0.1, x + s * 0.1, y - s * 0.1,
    x, y + s * 0.35);
  g.closePath();
}

/** Strokes a path under its fill: the cursor's rim. */
export function rimmed(g: G, p: Path2D, fill: string, rim: string,
  w = 2): void {
  g.lineJoin = "round"; g.lineWidth = w; g.strokeStyle = rim;
  g.stroke(p); g.fillStyle = fill; g.fill(p);
}

/** Catalmull-Rom smoothing: `n` points between each pair. */
export function smooth(p: { x: number; y: number }[], n: number):
  { x: number; y: number }[] {
  if (p.length < 3) return p.slice();
  const out: { x: number; y: number }[] = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)]!, b = p[i]!, c = p[i + 1]!,
      e = p[Math.min(p.length - 1, i + 2)]!;
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push({ x: 0.5 * ((2 * b.x) + (-a.x + c.x) * t + (2 * a.x - 5 * b.x
        + 4 * c.x - e.x) * t2 + (-a.x + 3 * b.x - 3 * c.x + e.x) * t3),
      y: 0.5 * ((2 * b.y) + (-a.y + c.y) * t + (2 * a.y - 5 * b.y
        + 4 * c.y - e.y) * t2 + (-a.y + 3 * b.y - 3 * c.y + e.y) * t3) });
    }
  }
  out.push(p[p.length - 1]!);
  return out;
}

/** A tapered ribbon along `p` (head first) as joined quads: half-width
 * `w(u)` and colour `c(u)` for u from 0 (head) to 1 (tail). */
export function strip(g: G, p: { x: number; y: number }[],
  w: (u: number) => number, c: (u: number) => string): void {
  const n = p.length;
  if (n < 2) return;
  const L: number[] = [], R: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = p[Math.max(0, i - 1)]!, b = p[Math.min(n - 1, i + 1)]!;
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
    const h = w(i / (n - 1));
    L.push(p[i]!.x - (dy / d) * h, p[i]!.y + (dx / d) * h);
    R.push(p[i]!.x + (dy / d) * h, p[i]!.y - (dx / d) * h);
  }
  for (let i = 0; i < n - 1; i++) {
    g.fillStyle = c(i / (n - 1)); g.strokeStyle = g.fillStyle;
    g.lineWidth = 0.6; g.beginPath();
    g.moveTo(L[i * 2]!, L[i * 2 + 1]!); g.lineTo(L[i * 2 + 2]!,
      L[i * 2 + 3]!); g.lineTo(R[i * 2 + 2]!, R[i * 2 + 3]!);
    g.lineTo(R[i * 2]!, R[i * 2 + 1]!); g.closePath(); g.fill();
    g.stroke();
  }
}

/** One filled, tapered ribbon along `p` (head first): a single path,
 * so no seams; `stops` colour it from head (0) to tail (1). `bloom`
 * adds a soft glow in the colour of the first stop. */
export function ribbonFill(g: G, p: { x: number; y: number }[],
  w: (u: number) => number, stops: [number, string][],
  bloom = 0): void {
  const n = p.length;
  if (n < 2) return;
  const left: number[] = [], right: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = p[Math.max(0, i - 1)]!, b = p[Math.min(n - 1, i + 1)]!;
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
    const h = w(i / (n - 1));
    left.push(p[i]!.x - (dy / d) * h, p[i]!.y + (dx / d) * h);
    right.push(p[i]!.x + (dy / d) * h, p[i]!.y - (dx / d) * h);
  }
  const k = g.createLinearGradient(p[0]!.x, p[0]!.y, p[n - 1]!.x,
    p[n - 1]!.y);
  for (const [at, c] of stops) k.addColorStop(at, c);
  g.beginPath(); g.moveTo(left[0]!, left[1]!);
  for (let i = 1; i < n; i++) g.lineTo(left[i * 2]!, left[i * 2 + 1]!);
  for (let i = n - 1; i >= 0; i--) g.lineTo(right[i * 2]!, right[i * 2 + 1]!);
  g.closePath(); g.fillStyle = k;
  if (bloom > 0) { g.shadowColor = stops[0]![1]; g.shadowBlur = bloom
    * (g.getTransform().a); }
  g.fill(); g.shadowBlur = 0; g.shadowColor = "transparent";
}
