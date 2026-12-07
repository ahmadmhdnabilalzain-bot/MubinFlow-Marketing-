// A donut that sweeps clockwise from the top, segment after segment,
// with a legend of label and value under it. Shares are of the sum.
import { ease, progress } from '../../easing';
import type { Ctx, StudioNode } from '../../node';
import { safeWidth } from '../../textkit';
import { ellipse } from './pathkit';
import { layer, strokeNodes } from './strokekit';
import {
  figure, mix, textAt, type Data, type Look, type Timing,
} from './chartkit';

const PAD = 44;
const R = 190;
const THICK = 64;
const ROW = 66;

export const donutHeight = (n: number): number =>
  PAD * 2 + R * 2 + THICK + 36 + n * ROW;

/** Start and end of each segment as shares 0..1 of the circle. */
export function arcs(values: readonly number[]): [number, number][] {
  const sum = values.reduce((a, b) => a + b, 0);
  let at = 0;
  return values.map((v) => {
    const a = at;
    at += v / sum;
    return [a, at];
  });
}

/** How much of the circle is drawn at a frame (0..1, eased). */
export const swept = (t: Timing, n: number, frame: number): number =>
  ease('standard', progress(frame, 0, t.grow + (n - 1) * t.stagger));

const tone = (look: Look, i: number, on: boolean): string =>
  on ? look.accent : mix(look.bar, look.panel, Math.min(0.7, i * 0.22));

export function donut(
  ctx: Ctx, d: Data, o: { look: Look; t: Timing; highlight: number;
    decimals: number; rtl: boolean },
): StudioNode[] {
  const n = d.values.length;
  const w = safeWidth(ctx);
  const cx = w / 2;
  const cy = PAD + R + THICK / 2;
  const sweep = swept(o.t, n, ctx.frame);
  const segs = arcs(d.values).flatMap(([a, b], i) => {
    const gap = 0.006;
    const to = Math.min(b - gap, sweep);
    const box = { x: cx - R, y: cy - R, w: R * 2, h: R * 2 };
    return strokeNodes(`g${i}`, ellipse(box), a + gap / 2,
      Math.max(a + gap / 2, to), { width: THICK, color: tone(o.look, i,
        i === o.highlight), cap: 'butt' });
  });
  const total = d.values.reduce((a, b) => a + b, 0);
  const dir = o.rtl ? 'right' : 'left';
  const legend = d.values.flatMap((v, i) => {
    const y = PAD * 2 + R * 2 + THICK + 8 + i * ROW;
    const a = Math.min(1, Math.max(0, (sweep * n - i) * 2));
    const pct = figure((v / total) * 100, o.decimals, '%', o.look.digits);
    return [
      { key: `c${i}`, tag: 'div', style: { position: 'absolute',
        [dir]: PAD, top: y + 14, width: 24, height: 24, borderRadius: 12,
        background: tone(o.look, i, i === o.highlight), opacity: a } },
      textAt(ctx, `l${i}`, d.labels[i] as never, { y,
        x: o.rtl ? PAD + 200 : PAD + 44,
        w: w - PAD * 2 - 44 - 200, px: 38, weight: 400,
        color: o.look.text, align: dir, opacity: a }),
      textAt(ctx, `v${i}`, pct, { x: o.rtl ? PAD : w - PAD - 200, y,
        w: 200, px: 38, weight: 700, color: o.look.text,
        align: o.rtl ? 'left' : 'right', opacity: a }),
    ] as StudioNode[];
  });
  return [layer('ring', w, donutHeight(n), segs), ...legend];
}
