// The SVG elliptical arc, from its end points to a run of straight
// pieces (the W3C implementation notes, section F.6.5).
import type { Pt } from "./types";

export function arcPoints(s: Pt, rx: number, ry: number, rotDeg: number,
  large: boolean, sweep: boolean, e: Pt, tol: number): Pt[] {
  if (rx === 0 || ry === 0 || (s.x === e.x && s.y === e.y)) return [e];
  rx = Math.abs(rx); ry = Math.abs(ry);
  const phi = (rotDeg * Math.PI) / 180;
  const c = Math.cos(phi), n = Math.sin(phi);
  const dx = (s.x - e.x) / 2, dy = (s.y - e.y) / 2;
  const x1 = c * dx + n * dy, y1 = -n * dx + c * dy;
  const lam = (x1 * x1) / (rx * rx) + (y1 * y1) / (ry * ry);
  if (lam > 1) { rx *= Math.sqrt(lam); ry *= Math.sqrt(lam); }
  const num = rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1;
  const den = rx * rx * y1 * y1 + ry * ry * x1 * x1;
  const k = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, num / den));
  const cxp = (k * rx * y1) / ry, cyp = (-k * ry * x1) / rx;
  const cx = c * cxp - n * cyp + (s.x + e.x) / 2;
  const cy = n * cxp + c * cyp + (s.y + e.y) / 2;
  const ang = (ux: number, uy: number, vx: number, vy: number) =>
    Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
  const t0 = ang(1, 0, (x1 - cxp) / rx, (y1 - cyp) / ry);
  let dt = ang((x1 - cxp) / rx, (y1 - cyp) / ry,
    (-x1 - cxp) / rx, (-y1 - cyp) / ry);
  if (!sweep && dt > 0) dt -= 2 * Math.PI;
  if (sweep && dt < 0) dt += 2 * Math.PI;
  const count = Math.max(4, Math.ceil(Math.abs(dt) * Math.sqrt(
    Math.max(rx, ry) / tol) / 1.5));
  const out: Pt[] = [];
  for (let i = 1; i <= count; i++) {
    const t = t0 + (dt * i) / count;
    out.push({ x: cx + rx * Math.cos(t) * c - ry * Math.sin(t) * n,
      y: cy + rx * Math.cos(t) * n + ry * Math.sin(t) * c });
  }
  out[out.length - 1] = e;
  return out;
}
