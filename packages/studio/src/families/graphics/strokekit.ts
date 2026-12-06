// One stroked path, trimmed by fractions of its length: the node the
// stroke and callout effects both draw. Trim is by dash, so the
// drawn length is exact whatever the curve.
import type { StudioNode } from '../../node';
import type { Cmd } from './pathkit';
import { flatten, lengthOf, toD } from './pathkit';

export interface StrokeLook {
  width: number;
  color: string;
  cap: 'round' | 'butt';
  opacity?: number;
  /** 0..0.5: share of the path at each end that narrows to a point. */
  taper?: number;
  /** A gradient along the stroke: its two ends, canvas px. */
  gradient?: undefined | { id: string; to: string; from: [number, number];
    end: [number, number] };
}

/** Dash settings that show the part from `a` to `b` (fractions). */
export function trim(
  len: number, a: number, b: number,
): { array: string; offset: number } {
  const shown = Math.max(0, (b - a) * len);
  return { array: `${shown} ${len * 2 + 10}`, offset: -a * len };
}

export function strokeNodes(
  key: string, cmds: readonly Cmd[], a: number, b: number, look: StrokeLook,
): StudioNode[] {
  const len = lengthOf(cmds);
  const t = trim(len, a, b);
  const seen = b - a > 0.0005;
  const taper = look.taper ?? 0;
  const paint = look.gradient ? `url(#${look.gradient.id})` : look.color;
  const defs: StudioNode[] = look.gradient ? [{ key: `${key}-defs`,
    tag: 'defs', children: [{ key: `${key}-lg`, tag: 'linearGradient',
      attrs: { id: look.gradient.id, gradientUnits: 'userSpaceOnUse',
        x1: look.gradient.from[0], y1: look.gradient.from[1],
        x2: look.gradient.end[0], y2: look.gradient.end[1] },
      children: [
        { key: `${key}-s0`, tag: 'stop',
          attrs: { offset: 0, 'stop-color': look.color } },
        { key: `${key}-s1`, tag: 'stop',
          attrs: { offset: 1, 'stop-color': look.gradient.to } }] }] }]
    : [];
  if (taper > 0) {
    return [...defs, { key, tag: 'path', attrs: { fill: paint,
      d: ribbon(cmds, a, b, look.width, taper) },
    style: { opacity: seen ? (look.opacity ?? 1) : 0 } }];
  }
  return [...defs, { key, tag: 'path', attrs: { d: toD(cmds), fill: 'none',
    stroke: paint, 'stroke-width': look.width,
    'stroke-linecap': look.cap, 'stroke-linejoin': 'round',
    'stroke-dasharray': t.array, 'stroke-dashoffset': t.offset },
  style: { opacity: seen ? (look.opacity ?? 1) : 0 } }];
}

/** An svg layer the size of the canvas to hold strokes. */
export function layer(
  key: string, w: number, h: number, children: StudioNode[],
  shadow = false,
): StudioNode {
  return { key, tag: 'svg', attrs: { width: w, height: h,
    viewBox: `0 0 ${w} ${h}` },
  style: { position: 'absolute', left: 0, top: 0, overflow: 'visible',
    ...(shadow ? { filter: 'drop-shadow(0 2px 5px rgba(8,12,20,0.55))' }
      : {}) },
  children };
}

const GAP = 6;

/** The stroke as a filled ribbon whose width narrows to a point at
 * both ends: width at the share s of the whole path. */
export function widthAt(w: number, s: number, taper: number): number {
  const k = Math.min(1, s / taper, (1 - s) / taper);
  return w * Math.sin((Math.max(0, k) * Math.PI) / 2);
}

export function ribbon(
  cmds: readonly Cmd[], a: number, b: number, w: number, taper: number,
): string {
  const pts = flatten(cmds);
  const cum = [0];
  for (let i = 1; i < pts.length; i++) {
    const [p, q] = [pts[i - 1] as [number, number], pts[i] as [number, number]];
    cum.push((cum[i - 1] as number) + Math.hypot(q[0] - p[0], q[1] - p[1]));
  }
  const total = cum[cum.length - 1] as number;
  const n = Math.max(2, Math.ceil(((b - a) * total) / GAP));
  const left: string[] = [];
  const right: string[] = [];
  for (let k = 0; k <= n; k++) {
    const s = a + ((b - a) * k) / n;
    const at = at2(pts, cum, s * total);
    const half = widthAt(w, s, taper) / 2;
    left.push(`${r2(at.x + at.nx * half)} ${r2(at.y + at.ny * half)}`);
    right.push(`${r2(at.x - at.nx * half)} ${r2(at.y - at.ny * half)}`);
  }
  return `M${left.join(' L')} L${right.reverse().join(' L')} Z`;
}

const r2 = (n: number): number => Math.round(n * 100) / 100;

function at2(
  pts: readonly (readonly [number, number])[], cum: number[], d: number,
): { x: number; y: number; nx: number; ny: number } {
  let i = 1;
  while (i < pts.length - 1 && (cum[i] as number) < d) i++;
  const p = pts[i - 1] as readonly [number, number];
  const q = pts[i] as readonly [number, number];
  const seg = Math.max(1e-6, (cum[i] as number) - (cum[i - 1] as number));
  const u = Math.min(1, Math.max(0, (d - (cum[i - 1] as number)) / seg));
  const dx = (q[0] - p[0]) / seg;
  const dy = (q[1] - p[1]) / seg;
  return { x: p[0] + (q[0] - p[0]) * u, y: p[1] + (q[1] - p[1]) * u,
    nx: -dy, ny: dx };
}
