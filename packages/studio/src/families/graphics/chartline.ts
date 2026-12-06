// A line: one polyline from the zero baseline scale, drawn on at a
// straight pace, a dot and its value coming in as the line reaches
// each point. Time reads left to right, mirrored for Arabic labels.
import { clamp, progress } from '../../easing';
import type { Ctx, StudioNode } from '../../node';
import { safeWidth } from '../../textkit';
import type { Cmd, Pt } from './pathkit';
import { layer, strokeNodes } from './strokekit';
import {
  figure, mix, textAt, type Data, type Look, type Timing,
} from './chartkit';

const PAD = 44;
export const lineHeight = 760;

export interface LineOpts {
  look: Look;
  t: Timing;
  max: number;
  highlight: number;
  decimals: number;
  unit: string;
  rtl: boolean;
}

/** Canvas-local points of the data in the panel. */
export function pointsOf(
  ctx: Ctx, values: readonly number[], max: number, rtl: boolean,
): Pt[] {
  const w = safeWidth(ctx) - PAD * 2;
  const slot = w / values.length;
  const base = lineHeight - PAD - 70;
  const top = PAD + 70;
  return values.map((v, i) => [PAD + slot * ((rtl ? values.length - 1 - i
    : i) + 0.5), base - ((base - top) * v) / max]);
}

/** Frames the whole line takes: grow after the last stagger. */
export const spanOf = (t: Timing, n: number): number =>
  (n - 1) * t.stagger + t.grow;

/** Cumulative share of the line's length at each point. */
export function sharesOf(pts: readonly Pt[]): number[] {
  const seg = pts.slice(1).map((q, i) => Math.hypot(
    q[0] - (pts[i] as Pt)[0], q[1] - (pts[i] as Pt)[1]));
  const total = seg.reduce((a, b) => a + b, 0);
  let at = 0;
  return [0, ...seg.map((s) => (at += s) / total)];
}

export function lines(ctx: Ctx, d: Data, o: LineOpts): StudioNode[] {
  const n = d.values.length;
  const w = safeWidth(ctx) - PAD * 2;
  const pts = pointsOf(ctx, d.values, o.max, o.rtl);
  const shares = sharesOf(pts);
  const span = spanOf(o.t, n);
  const head = clamp(ctx.frame / span, 0, 1);
  const base = lineHeight - PAD - 70;
  const cmds: Cmd[] = pts.map((q, i) =>
    ({ c: i === 0 ? 'M' : 'L', v: [q[0], q[1]] }));
  const grid = [0, 0.5, 1].map((g, i) => ({ key: `g${i}`, tag: 'div',
    style: { position: 'absolute', left: PAD,
      top: base - (base - PAD - 70) * g, width: w, height: i === 0 ? 3 : 2,
      background: mix(o.look.panel, o.look.text, i === 0 ? 0.4 : 0.14) } }));
  const marks = pts.flatMap((q, i) => {
    const at = (shares[i] as number) * span;
    const k = progress(ctx.frame, at, 6);
    const on = i === o.highlight || (o.highlight < 0 && i === n - 1);
    const val = figure(d.values[i] as number, o.decimals, o.unit,
      o.look.digits);
    return [{ key: `p${i}`, tag: 'div', style: { position: 'absolute',
      left: q[0] - 12, top: q[1] - 12, width: 24, height: 24,
      borderRadius: 12, boxSizing: 'border-box',
      background: on ? o.look.accent : o.look.panel,
      border: `4px solid ${on ? o.look.accent : o.look.bar}`,
      transform: `scale(${k})` } },
    textAt(ctx, `v${i}`, val, { x: q[0] - 70, y: q[1] - 66, w: 140,
      px: 36, weight: 700, color: o.look.text, align: 'center',
      opacity: progress(ctx.frame, at + 4, o.t.labelFrames) }),
    textAt(ctx, `l${i}`, d.labels[i] as never, { x: q[0] - w / n / 2,
      y: base + 18, w: w / n, px: Math.min(32, w / n / 4.2), weight: 400,
      color: o.look.text, align: 'center' })] as StudioNode[];
  });
  const line = layer('curve', ctx.canvas.width, lineHeight,
    strokeNodes('ln', cmds, 0, head, { width: 8, color: o.look.bar,
      cap: 'round' }));
  return [...(grid as StudioNode[]), line, ...marks];
}
