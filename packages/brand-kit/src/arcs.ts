// SVG elliptical arcs (A/a) turned into cubic curves on input, so the
// rest of the package only ever sees M L Q C Z. Maths: SVG 1.1, F.6.
import type { Cmd } from "./geometry";

type Cubic = Extract<Cmd, { t: "C" }>;
export type ArcArgs = [number, number, number, number, number,
  number, number];

const NUM = /^[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/;

/** Arc arguments: seven numbers each, flags may be glued ("0 011 5"). */
export function arcArgs(s: string): ArcArgs[] {
  const out: ArcArgs[] = [];
  let rest = s.replace(/^[\s,]+/, "");
  const next = (flag: boolean): number => {
    const m = flag ? /^[01]/.exec(rest) : NUM.exec(rest);
    if (!m) throw new Error("bad path arguments for A");
    rest = rest.slice(m[0].length).replace(/^[\s,]+/, "");
    return Number(m[0]);
  };
  while (rest.length) {
    out.push([next(false), next(false), next(false), next(true),
      next(true), next(false), next(false)]);
  }
  if (!out.length) throw new Error("bad path arguments for A");
  return out;
}

const ang = (ux: number, uy: number, vx: number, vy: number): number =>
  Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);

/** Cubics for one arc from (x0, y0); none when it has no length. */
export function arcToCubics(x0: number, y0: number, a: ArcArgs): Cmd[] {
  const [rx0, ry0, rot, large, sweep, x, y] = a;
  if (x0 === x && y0 === y) return [];
  let rx = Math.abs(rx0), ry = Math.abs(ry0);
  if (rx === 0 || ry === 0) return [{ t: "L", x, y }];
  const phi = (rot * Math.PI) / 180, cp = Math.cos(phi), sp = Math.sin(phi);
  const dx = (x0 - x) / 2, dy = (y0 - y) / 2;
  const x1 = cp * dx + sp * dy, y1 = -sp * dx + cp * dy;
  const lam = (x1 * x1) / (rx * rx) + (y1 * y1) / (ry * ry);
  if (lam > 1) { rx *= Math.sqrt(lam); ry *= Math.sqrt(lam); }
  const num = rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1;
  const den = rx * rx * y1 * y1 + ry * ry * x1 * x1;
  const co = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, num / den));
  const cxp = (co * rx * y1) / ry, cyp = (-co * ry * x1) / rx;
  const cx = cp * cxp - sp * cyp + (x0 + x) / 2;
  const cy = sp * cxp + cp * cyp + (y0 + y) / 2;
  const t1 = ang(1, 0, (x1 - cxp) / rx, (y1 - cyp) / ry);
  let dt = ang((x1 - cxp) / rx, (y1 - cyp) / ry,
    (-x1 - cxp) / rx, (-y1 - cyp) / ry);
  if (!sweep && dt > 0) dt -= 2 * Math.PI;
  if (sweep && dt < 0) dt += 2 * Math.PI;
  const n = Math.max(1, Math.ceil(Math.abs(dt) / (Math.PI / 2) - 1e-9));
  const d = dt / n, k = (4 / 3) * Math.tan(d / 4);
  const pt = (t: number): [number, number] => [
    cx + rx * Math.cos(t) * cp - ry * Math.sin(t) * sp,
    cy + rx * Math.cos(t) * sp + ry * Math.sin(t) * cp];
  const dv = (t: number): [number, number] => [
    -rx * Math.sin(t) * cp - ry * Math.cos(t) * sp,
    -rx * Math.sin(t) * sp + ry * Math.cos(t) * cp];
  const out: Cubic[] = [];
  for (let i = 0; i < n; i++) {
    const ta = t1 + i * d, tb = ta + d;
    const [ax, ay] = pt(ta), [bx, by] = i === n - 1 ? [x, y] : pt(tb);
    const [ux, uy] = dv(ta), [vx, vy] = dv(tb);
    out.push({ t: "C", x1: ax + k * ux, y1: ay + k * uy,
      x2: bx - k * vx, y2: by - k * vy, x: bx, y: by });
  }
  return out;
}
