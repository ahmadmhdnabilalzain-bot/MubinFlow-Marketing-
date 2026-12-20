// Logo gate: thin strokes and gaps (LEDGER 4ta; owner items 33, 80,
// and 27 as the same measure on paper). The master is printed at
// business-card size (mark 15 mm tall, lockup 40 mm wide); no ink part
// and no gap between inks may be narrower than 1.5 pt there.
import { area, inkMask, parts, render, thinInk, thinPaper, viewBoxOf }
  from './logo-ban-raster.mjs';

const fault = (ban, code, msg) => `ban-${ban} ${code}: ${msg}`;
export const MIN_PT = 1.5;
export const PX_PER_MM = 24;
const MM_PER_PT = 25.4 / 72;

/** Card size in mm: a mark is 15 mm tall, a lockup 40 mm wide. */
export const CARD_MM = { mark: { h: 15 }, lockup: { w: 40 } };

async function cardRender(svg, kind) {
  const vb = viewBoxOf(svg);
  if (!vb) throw new Error('svg has no viewBox');
  const [w, h] = kind === 'mark'
    ? [Math.round(CARD_MM.mark.h * PX_PER_MM * vb.w / vb.h),
      CARD_MM.mark.h * PX_PER_MM]
    : [CARD_MM.lockup.w * PX_PER_MM, Math.round(CARD_MM.lockup.w
      * PX_PER_MM * vb.h / vb.w)];
  return render(svg, w, h);
}

/** The thin parts of a render at card size: [{ size, what }]. */
export async function thinParts(svg, kind = 'mark') {
  const mask = inkMask(await cardRender(svg, kind));
  const r = MIN_PT * MM_PER_PT * PX_PER_MM / 2;
  const big = (m) => parts(m, mask.w, mask.h)
    .filter((p) => p.size >= 8 * r * r);
  return [...big(thinInk(mask, r)).map((p) => ({ ...p, what: 'stroke' })),
    ...big(thinPaper(mask, r)).map((p) => ({ ...p, what: 'gap' }))]
    .concat(area(mask) ? [] : [{ size: 0, what: 'blank' }]);
}

/** Item 33 (and 27): ink or paper narrower than 1.5 pt at card size. */
export async function strokeFaults(svg, kind = 'mark') {
  const t = await thinParts(svg, kind);
  return t.map((p) => fault(33, p.what === 'gap' ? 'gap-too-thin'
    : p.what === 'blank' ? 'blank' : 'stroke-too-thin',
  `a ${p.what} under ${MIN_PT} pt at business-card size `
    + `(${p.size} px near ${Math.round(p.cx ?? 0)},${Math.round(p.cy ?? 0)})`));
}

/** Item 80: a wordmark set in a hairline weight (100 or 200), or with
 * a thin part at card size, vanishes small. `spec.weight` is the
 * face weight the designer used; the svg is the outlined wordmark. */
export async function wordmarkWeightFaults(svg, spec = {}) {
  const out = [];
  if (spec.weight !== undefined && spec.weight < 300) {
    out.push(fault(80, 'hairline-weight', `weight ${spec.weight} `
      + 'vanishes at small sizes (300 or heavier)'));
  }
  for (const p of (await thinParts(svg, 'lockup')).filter((x) => x.what
    === 'stroke')) {
    out.push(fault(80, 'thin-letter', `a letter part under ${MIN_PT} pt `
      + `at card size (${p.size} px)`));
    break;
  }
  return out;
}
