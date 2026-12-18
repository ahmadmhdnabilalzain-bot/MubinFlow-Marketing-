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

/** A pill label with monospace text; (x, y) is its top left. */
export function tag(g: G, text: string, x: number, y: number,
  bg: string, fg: string): number {
  g.font = MONO;
  const w = Math.ceil(g.measureText(text).width) + 12;
  g.fillStyle = bg; g.beginPath();
  g.roundRect(x, y, w, 18, 4); g.fill();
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
