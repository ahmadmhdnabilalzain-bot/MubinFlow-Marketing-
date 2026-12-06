// Bars: rows (label above, bar grows along the width: the portrait
// layout) or columns (labels below, bars rise from the baseline).
import type { Ctx, StudioNode } from '../../node';
import { safeWidth } from '../../textkit';
import {
  figure, growth, labelIn, mix, textAt, type Data, type Look, type Timing,
} from './chartkit';

export interface BarOpts {
  look: Look;
  t: Timing;
  max: number;
  highlight: number;
  decimals: number;
  unit: string;
  rtl: boolean;
}

const PAD = 44;

/** Panel height for n rows. */
export const rowsHeight = (n: number): number => PAD * 2 + n * 132 - 28;

export function rows(ctx: Ctx, d: Data, o: BarOpts): StudioNode[] {
  const w = safeWidth(ctx) - PAD * 2;
  return d.values.flatMap((v, i) => {
    const y = PAD + i * 132;
    const k = growth(o.t, i, ctx.frame);
    const on = i === o.highlight || o.highlight < 0;
    const col = on ? o.look.accent : o.look.bar;
    const a = labelIn(o.t, i, ctx.frame);
    const side = o.rtl ? 'right' : 'left';
    const far = o.rtl ? 'left' : 'right';
    const value = figure(v, o.decimals, o.unit, o.look.digits);
    return [
      textAt(ctx, `l${i}`, d.labels[i] as never, { y, px: 38, weight: 400,
        x: o.rtl ? PAD + w * 0.38 : PAD, w: w * 0.62, color: o.look.text,
        align: side }),
      textAt(ctx, `v${i}`, value, { y, px: 38, weight: 700, opacity: a,
        x: o.rtl ? PAD : PAD + w * 0.62, w: w * 0.38, color: o.look.text,
        align: far }),
      { key: `t${i}`, tag: 'div', style: { position: 'absolute', left: PAD,
        top: y + 62, width: w, height: 26, borderRadius: 13,
        background: mix(o.look.panel, o.look.text, 0.12) } },
      { key: `b${i}`, tag: 'div', style: { position: 'absolute',
        [side]: PAD, top: y + 62, width: Math.max(0, (v / o.max) * w * k),
        height: 26, borderRadius: 13, background: col } },
    ] as StudioNode[];
  });
}

export const columnsHeight = 760;

export function columns(ctx: Ctx, d: Data, o: BarOpts): StudioNode[] {
  const w = safeWidth(ctx) - PAD * 2;
  const n = d.values.length;
  const slot = w / n;
  const base = columnsHeight - PAD - 70;
  const top = PAD + 60;
  return d.values.flatMap((v, i) => {
    const at = o.rtl ? n - 1 - i : i;
    const x = PAD + at * slot;
    const k = growth(o.t, i, ctx.frame);
    const full = ((base - top) * v) / o.max;
    const on = i === o.highlight || o.highlight < 0;
    const a = labelIn(o.t, i, ctx.frame);
    const val = figure(v, o.decimals, o.unit, o.look.digits);
    return [
      { key: `b${i}`, tag: 'div', style: { position: 'absolute',
        left: x + slot * 0.2, width: slot * 0.6, top: base - full * k,
        height: full * k, borderRadius: '14px 14px 0 0',
        background: on ? o.look.accent : o.look.bar } },
      textAt(ctx, `v${i}`, val, { x, y: base - full - 56, w: slot,
        px: 38, weight: 700, color: o.look.text, align: 'center',
        opacity: a }),
      textAt(ctx, `l${i}`, d.labels[i] as never, { x, y: base + 16,
        w: slot, px: Math.min(34, slot / 4.2), weight: 400,
        color: o.look.text, align: 'center' }),
    ] as StudioNode[];
  }).concat([{ key: 'axis', tag: 'div', style: { position: 'absolute',
    left: PAD, top: base, width: w, height: 3,
    background: mix(o.look.panel, o.look.text, 0.4) } }]);
}
