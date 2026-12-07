import { defineComponent } from '../component';
import { ease, progress } from '../easing';
import type { Ctx, StudioNode } from '../node';
import { p, type TextValue } from '../props';
import { PANEL_PROPS, bandOf, panelFor } from '../scrim';
import {
  exitFade, fitPx, safeBox, safeWidth, textAlign, textStyle, widest,
} from '../textkit';

interface Props {
  en: string;
  ar: string;
  leader: 'en' | 'ar';
  size: number;
  y: number;
  gap: number;
  lag: number;
  align: 'start' | 'centre';
  color: string;
  exitFrames: number;
  panel: 'none' | 'solid';
  panelColor: string;
}

function line(
  pr: Props, ctx: Ctx, lang: 'en' | 'ar', order: number, size: number,
): StudioNode {
  const tv: TextValue = { text: lang === 'en' ? pr.en : pr.ar, lang };
  const e = ease('expoOut', progress(ctx.frame, order * pr.lag, 14));
  const travel = (1 - e) * 40;
  const shift = lang === 'ar' ? `${travel}px, 0px` : `0px, ${travel}px`;
  return { key: lang, tag: 'div', ink: true, text: tv.text, lang,
    dir: lang === 'ar' ? 'rtl' : 'ltr',
    style: { ...textStyle(ctx, lang, size, { color: pr.color }),
      textAlign: textAlign(lang, pr.align), opacity: Math.min(1, e * 2),
      transform: `translate(${shift})` } };
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  // One size for both: the Arabic is scaled by the measured ratio of
  // its font entry (see fonts[].scale), never by a copied percentage.
  const tvs: TextValue[] = [{ text: pr.en, lang: 'en' },
    { text: pr.ar, lang: 'ar' }];
  const size = Math.min(...tvs.map((t) =>
    fitPx(ctx, t, pr.size, safeWidth(ctx))));
  const second = pr.leader === 'en' ? 'ar' : 'en';
  const lines = [line(pr, ctx, pr.leader, 0, size),
    line(pr, ctx, second, 1, size)];
  const fade = exitFade(ctx, pr.exitFrames);
  const wide = Math.max(...tvs.map((t) => widest(ctx, t, size)));
  const h = size * (1.08 + 1.3 * 0.96 + pr.gap);
  return [...panelFor(ctx, pr, { y: pr.y, w: wide, h, size, lang: 'en',
    align: pr.align }, fade),
  { key: 'pair', tag: 'div', children: lines,
    style: { ...safeBox(ctx, pr.y, { display: 'flex',
      flexDirection: 'column', gap: size * pr.gap,
      opacity: exitFade(ctx, pr.exitFrames) }) } }];
}

export const pair = defineComponent<Props>({
  meta: {
    id: 'bilingual-pair',
    family: 'type-in-motion',
    purpose: 'The same line in English and Arabic stacked in one frame, '
      + 'one box and one size, the leader first and the second '
      + '6 frames later.',
    notFor: 'More than 7 words a language or 4 lines in the frame '
      + '(make two files); Arabic sized by a copied percentage (the '
      + 'size comes from the font entry measured scale).',
    languages: ['en', 'ar'],
    example: {
      from: 0, to: 74,
      props: { en: 'Open every day', ar: 'مفتوح كل يوم', leader: 'ar',
        size: 120, y: 0.5 },
    },
  },
  props: [
    p.str('en', 'The English line.'),
    p.str('ar', 'The Arabic line.'),
    p.oneOf('leader', 'Which language arrives first (the voice or the '
      + 'first audience).', ['en', 'ar'], 'ar'),
    p.num('size', 'Pixels at the Latin scale; Arabic follows the font '
      + 'entry scale.', { def: 120, min: 40, max: 300 }),
    p.num('y', 'Vertical centre in the safe zone, 0 to 1.',
      { def: 0.5, min: 0, max: 1 }),
    p.num('gap', 'Space between the lines, in em.',
      { def: 0.25, min: 0, max: 2 }),
    p.int('lag', 'Frames between the leader and the second.',
      { def: 6, min: 0, max: 30 }),
    p.oneOf('align', 'start puts each at its own reading start.',
      ['start', 'centre'], 'centre'),
    p.color('color', 'Text colour.', { def: '#ffffff' }),
    p.int('exitFrames', 'Frames of fade at the clip end.',
      { def: 0, min: 0, max: 60 }),
    ...PANEL_PROPS,
  ],
  render,
  band: (pr, env) => bandOf(env, pr.y, pr.size * 3.2, pr.size),
  check: (pr) => {
    const count = (s: string) => s.split(/\s+/).filter(Boolean).length;
    const out: string[] = [];
    for (const lang of ['en', 'ar'] as const) {
      if (count(pr[lang]) > 7) {
        out.push(`property "${lang}": more than 7 words; a two-language `
          + 'frame holds 7 words a line at most');
      }
    }
    return out;
  },
});
