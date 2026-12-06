// T5 phrase-stack: a phrase set as a fitted block. Every line is sized
// so that it is as wide as the block (a justified poster block), and
// the lines arrive from their slots in rhythm.
import { defineComponent } from '../../component';
import { progress } from '../../core';
import type { Ctx, StudioNode } from '../../node';
import { p, type TextValue } from '../../props';
import { PANEL_PROPS, bandOf, panelFor } from '../../scrim';
import {
  clampY, clampYEnv, linesOf, pickFont, safeBox, safeHeight, safeWidth,
  textStyle,
} from '../../textkit';
import { CURVE_NAMES, curve, slotNode, slotOf, widthOf, type CurveName }
  from './kit';

interface Props {
  text: TextValue;
  fit: number;
  maxSize: number;
  leading: number;
  emphasis: number;
  y: number;
  color: string;
  each: number;
  duration: number;
  settle: number;
  curve: CurveName;
  panel: 'none' | 'solid';
  panelColor: string;
}

interface Row {
  text: string;
  size: number;
  weight: number;
  lineH: number;
}

/** Each line at the size that makes it exactly `width` wide. */
export function rowsOf(pr: Props, ctx: Ctx, width: number): Row[] {
  const lang = pr.text.lang;
  const rows = linesOf(pr.text.text).map((text, i) => {
    const weight = pr.emphasis === i + 1 || pr.emphasis === 0 ? 700 : 400;
    const at100 = widthOf(ctx, text, lang, 100, weight);
    const cap = lang === 'ar' ? pr.maxSize * 0.62 : pr.maxSize;
    const size = Math.min(cap, (100 * width) / at100);
    const sc = pickFont(ctx.fonts, lang, weight).scale;
    // Arabic marks above and below need room: leading of 1.5 or more.
    const lead = lang === 'ar' ? Math.max(1.5, pr.leading) : pr.leading;
    return { text, size, weight, lineH: size * sc * lead };
  });
  // The block never outgrows the safe zone: every line shrinks alike.
  const total = rows.reduce((s, r) => s + r.lineH, 0);
  const k = Math.min(1, (safeHeight(ctx) * 0.94) / total);
  return rows.map((r) => ({ ...r, size: r.size * k, lineH: r.lineH * k }));
}

const blockWidth = (pr: Props, ctx: Ctx): number =>
  Math.min(safeWidth(ctx), ctx.canvas.width * pr.fit);

function lineNode(
  pr: Props, ctx: Ctx, r: Row, i: number,
): StudioNode {
  const lang = pr.text.lang;
  const sc = pickFont(ctx.fonts, lang, r.weight).scale;
  const slot = slotOf(lang, r.size * sc, r.lineH);
  const t = progress(ctx.frame, i * pr.each, pr.duration);
  const k = curve(pr.curve, t);
  // A three per cent settle at most, and only when asked for.
  const scale = 1 + pr.settle * (1 - k);
  const kid: StudioNode = { key: `t${i}`, tag: 'span', text: r.text,
    style: { display: 'block', whiteSpace: 'pre', textAlign: 'center',
      transform: `scale(${scale})`,
      ...textStyle(ctx, lang, r.size, { weight: r.weight,
        color: pr.color, lineHeight: r.lineH / (r.size * sc) }) } };
  return slotNode(`s${i}`, slot, (1 - k) * slot.hide, [kid]);
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const lang = pr.text.lang;
  const width = blockWidth(pr, ctx);
  const rows = rowsOf(pr, ctx, width);
  const h = rows.reduce((s, r) => s + r.lineH, 0);
  const y = clampY(ctx, pr.y, h);
  const box: StudioNode = { key: 'box', tag: 'div', ink: true,
    children: rows.map((r, i) => lineNode(pr, ctx, r, i)),
    lang, dir: lang === 'ar' ? 'rtl' : 'ltr',
    style: safeBox(ctx, y, { color: pr.color }) };
  const size = Math.max(...rows.map((r) => r.size));
  return [...panelFor(ctx, pr, { y, w: width, h, size, lang }, 1), box];
}


export const phraseStack = defineComponent<Props>({
  meta: {
    id: 'phrase-stack',
    family: 'type-in-motion',
    purpose: 'Two to five short lines set as one justified poster '
      + 'block: every line is sized to the same width and arrives from '
      + 'its own slot in rhythm. Hooks and one-line offers.',
    notFor: 'Long lines (the type would be small); Arabic stretched '
      + 'with kashida (it is fitted by size only); body copy.',
    languages: ['en', 'ar'],
    example: {
      from: 0, to: 89,
      props: { text: { text: 'Made\nslowly.\nWorth it.', lang: 'en' },
        y: 0.45 },
    },
  },
  props: [
    p.text('text', 'The lines, \\n between; 2 to 5 lines, each a '
      + 'short phrase.'),
    p.num('fit', 'Block width as a share of the frame width, capped '
      + 'by the safe width.', { def: 0.88, min: 0.6, max: 0.95 }),
    p.num('maxSize', 'Largest pixel size a line may take, so a short '
      + 'word does not grow without limit.',
    { def: 330, min: 80, max: 600 }),
    p.num('leading', 'Line height as a share of the size.',
      { def: 1, min: 0.85, max: 1.1 }),
    p.int('emphasis', 'Which line (1 first) is bold and the rest '
      + 'regular; 0 sets every line bold.', { def: 0, min: 0, max: 5 }),
    p.num('y', 'Vertical centre in the safe zone, 0 to 1.',
      { def: 0.5, min: 0, max: 1 }),
    p.color('color', 'Text colour.', { def: '#ffffff' }),
    p.int('each', 'Frames between one line and the next.',
      { def: 4, min: 1, max: 10 }),
    p.int('duration', 'Frames each line takes.',
      { def: 10, min: 6, max: 24 }),
    p.num('settle', 'Scale a line settles from (0.03 is three per '
      + 'cent); 0 for none. Use only on high-energy pieces.',
    { def: 0, min: 0, max: 0.05 }),
    p.oneOf('curve', 'Curve of the arrival.', CURVE_NAMES, 'expo'),
    ...PANEL_PROPS,
  ],
  render,
  band: (pr, env) => {
    const n = linesOf(pr.text.text).length;
    const h = n * pr.maxSize * 0.5 * pr.leading;
    return bandOf(env, clampYEnv(env, pr.y, h), h, pr.maxSize * 0.5);
  },
  check: (pr, env) => {
    const out: string[] = [];
    const n = linesOf(pr.text.text).length;
    if (n < 2 || n > 5) {
      out.push(`property "text": ${n} line(s); a phrase stack is 2 to 5`);
    }
    const need = (n - 1) * pr.each + pr.duration;
    if (need >= env.clipFrames) {
      out.push(`property "duration": the stack needs ${need} frames `
        + `but the clip is ${env.clipFrames}`);
    }
    return out;
  },
});
