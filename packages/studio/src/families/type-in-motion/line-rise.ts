// T1 line-rise: each line slides up from under a hard invisible edge.
// No fade; the line seems cut from the page by its slot.
import { defineComponent } from '../../component';
import { bezier, progress, stagger } from '../../core';
import type { Ctx, StudioNode } from '../../node';
import { p, type TextValue } from '../../props';
import { PANEL_PROPS, bandOf, panelFor } from '../../scrim';
import {
  clampY, clampYEnv, fitPx, linesOf, pickFont, safeBox,
  safeWidth, textAlign, textStyle, widest,
} from '../../textkit';
import { CURVE_NAMES, EXIT, curve, slotOf, slotNode, unit, type CurveName }
  from './kit';

interface Props {
  text: TextValue;
  size: number;
  y: number;
  align: 'start' | 'centre';
  color: string;
  travel: number;
  stagger: number;
  duration: number;
  curve: CurveName;
  direction: 'up' | 'down';
  exitFrames: number;
  panel: 'none' | 'solid';
  panelColor: string;
}

const lineHeight = (lang: string): number => (lang === 'ar' ? 1.3 : 1.08);

/** Offset in px of line i at frame f (0 is at rest, + is below). */
export function lineOffset(
  pr: Props, hide: number, i: number, n: number, f: number, len: number,
): number {
  const sign = pr.direction === 'up' ? 1 : -1;
  const start = stagger({ count: n, each: pr.stagger }).starts[i] ?? 0;
  const arrive = curve(pr.curve, progress(f, start, pr.duration));
  const out0 = len - 1 - pr.exitFrames - 2 * (n - 1) + 2 * i;
  const leave = pr.exitFrames > 0
    ? bezier(EXIT, progress(f, out0, pr.exitFrames)) : 0;
  return sign * hide * (pr.travel * (1 - arrive) - leave);
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const lang = pr.text.lang;
  const size = fitPx(ctx, pr.text, pr.size, safeWidth(ctx));
  const sc = pickFont(ctx.fonts, lang, 700).scale;
  const lineH = size * lineHeight(lang) * sc;
  const slot = slotOf(lang, size * sc, lineH);
  const lines = linesOf(pr.text.text);
  const h = lines.length * lineH;
  const y = clampY(ctx, pr.y, h);
  const kids = lines.map((t, i) => slotNode(`s${i}`, slot,
    lineOffset(pr, slot.hide, i, lines.length, ctx.frame, ctx.length),
    [{ key: `t${i}`, tag: 'span', text: t, style: { display: 'block',
      whiteSpace: 'pre' } }],
    { textAlign: textAlign(lang, pr.align) }));
  const box: StudioNode = { key: 'box', tag: 'div', ink: true,
    children: kids, lang, dir: lang === 'ar' ? 'rtl' : 'ltr',
    style: { ...safeBox(ctx, y),
      ...textStyle(ctx, lang, size, { color: pr.color }) } };
  return [...panelFor(ctx, pr, { y, w: widest(ctx, pr.text, size), h, size,
    lang, align: pr.align }, 1), box];
}

export const lineRise = defineComponent<Props>({
  meta: {
    id: 'line-rise',
    family: 'type-in-motion',
    purpose: 'Lines of a hero claim or price slide up out of a clipped '
      + 'slot, one after another, with no fade: the line looks cut from '
      + 'the page by its edge.',
    notFor: 'More than three lines (the last waits too long); body '
      + 'copy; words that must arrive one by one (use word-cascade).',
    languages: ['en', 'ar'],
    example: {
      from: 0, to: 89,
      props: { text: { text: 'Roasted slowly.\nServed fresh.', lang: 'en' },
        size: 140, y: 0.4 },
    },
  },
  props: [
    p.text('text', 'The lines; \\n breaks a line. One line is one slot.'),
    p.num('size', 'Pixels at the Latin scale; shrunk to fit the width.',
      { def: 140, min: 60, max: 360 }),
    p.num('y', 'Vertical centre in the safe zone, 0 top to 1 bottom.',
      { def: 0.5, min: 0, max: 1 }),
    p.oneOf('align', 'Alignment inside the safe width.',
      ['start', 'centre'], 'centre'),
    p.color('color', 'Text colour.', { def: '#ffffff' }),
    p.num('travel', 'Share of the hiding distance each line travels; 1 '
      + 'starts fully hidden, under 1 shows a sliver on frame 0.',
    { def: 1, min: 0.8, max: 1.1 }),
    p.int('stagger', 'Frames between one line and the next.',
      { def: 3, min: 1, max: 8 }),
    p.int('duration', 'Frames each line takes to rise.',
      { def: 12, min: 6, max: 30 }),
    p.oneOf('curve', 'Curve of the rise: expo is the default; decelerate '
      + 'is calmer.', CURVE_NAMES, 'expo'),
    p.oneOf('direction', 'up rises from below; down drops from above.',
      ['up', 'down'], 'up'),
    p.int('exitFrames', 'Frames the lines take to leave through the top '
      + 'of their slots at the clip end (6 reads as quick); 0 to cut.',
    { def: 0, min: 0, max: 20 }),
    ...PANEL_PROPS,
  ],
  render,
  band: (pr, env) => {
    const n = linesOf(pr.text.text).length;
    const h = n * pr.size * lineHeight(pr.text.lang);
    return bandOf(env, clampYEnv(env, pr.y, h), h, pr.size);
  },
  check: (pr, env) => {
    const out: string[] = [];
    const n = linesOf(pr.text.text).length;
    if (n > 3) {
      out.push(`property "text": ${n} lines; line-rise takes 3 at most `
        + 'because the last line would wait too long to arrive');
    }
    const need = (n - 1) * pr.stagger + pr.duration;
    const exit = pr.exitFrames > 0 ? pr.exitFrames + 2 * (n - 1) : 0;
    if (need + exit >= env.clipFrames) {
      out.push(`property "duration": the lines need ${need} frames to `
        + `arrive${exit ? ` and ${exit} to leave` : ''} but the clip is `
        + `${env.clipFrames}; there must be a rest to read in`);
    }
    return out;
  },
});
