import { defineComponent } from '../component';
import { ease, progress } from '../easing';
import type { Ctx, StudioNode } from '../node';
import { p, type TextValue } from '../props';
import {
  fitPx, safeHeight, safeWidth, textStyle,
} from '../textkit';

interface Props {
  name: TextValue;
  role: TextValue;
  size: number;
  y: number;
  accent: string;
  panel: string;
  color: string;
  inFrames: number;
  outFrames: number;
}

/** Height of the card: name, role, gap and padding, as render lays out. */
export function lowerThirdHeight(size: number, roleLang: 'en' | 'ar')
  : number {
  const role = Math.max(size * 0.7, 44) * LH[roleLang] * 1.18;
  return size * 1.3 * 1.18 + role + size * 0.1 + 2 * size * 0.35;
}

const LH = { en: 1.08, ar: 1.3 };

function reveal(pr: Props, ctx: Ctx): number {
  const into = ease('expoOut', progress(ctx.frame, 0, pr.inFrames));
  const left = ctx.length - 1 - ctx.frame;
  const out = pr.outFrames > 0
    ? ease('accelerate', progress(pr.outFrames - left, 0, pr.outFrames)) : 0;
  return into * (1 - out);
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const rtl = pr.name.lang === 'ar';
  const w = Math.min(safeWidth(ctx), ctx.canvas.width * 0.8);
  const size = fitPx(ctx, pr.name, pr.size, w - pr.size * 1.2);
  const k = reveal(pr, ctx);
  const clip = rtl ? `inset(0 0 0 ${(1 - k) * 100}%)`
    : `inset(0 ${(1 - k) * 100}% 0 0)`;
  const top = ctx.safe.top + safeHeight(ctx) * pr.y;
  const side = rtl ? { right: ctx.safe.right } : { left: ctx.safe.left };
  const name: StudioNode = { key: 'name', tag: 'div', ink: true,
    text: pr.name.text, lang: pr.name.lang,
    dir: rtl ? 'rtl' : 'ltr',
    style: textStyle(ctx, pr.name.lang, size, { color: pr.color }) };
  const role: StudioNode = { key: 'role', tag: 'div', ink: true,
    text: pr.role.text, lang: pr.role.lang,
    dir: pr.role.lang === 'ar' ? 'rtl' : 'ltr',
    style: textStyle(ctx, pr.role.lang, Math.max(size * 0.7, 44),
      { color: pr.color, weight: 400 }) };
  return [{ key: 'third', tag: 'div', children: [
    { key: 'accent', tag: 'div', style: { width: size * 0.12,
      alignSelf: 'stretch', background: pr.accent } },
    { key: 'text', tag: 'div', children: [name, role],
      style: { display: 'flex', flexDirection: 'column',
        gap: size * 0.1, padding: `${size * 0.35}px ${size * 0.6}px` } },
  ], style: { position: 'absolute', top, ...side,
    width: 'fit-content', maxWidth: w,
    transform: 'translateY(-100%)', display: 'flex',
    flexDirection: 'row', background: pr.panel,
    borderRadius: size * 0.18,
    clipPath: clip, direction: rtl ? 'rtl' : 'ltr' } }];
}

export const lowerThird = defineComponent<Props>({
  meta: {
    id: 'lower-third',
    family: 'brand',
    purpose: 'A name and role card that wipes in from the reading start '
      + 'and out again, mirrored for Arabic.',
    notFor: 'A caption (use caption); more than two lines; sitting '
      + 'below the safe zone of the destination.',
    languages: ['en', 'ar'],
    example: {
      from: 0, to: 74,
      props: { name: { text: 'Sara Haddad', lang: 'en' },
        role: { text: 'Head of Studio', lang: 'en' }, y: 0.82 },
    },
  },
  props: [
    p.text('name', 'The name line.'),
    p.text('role', 'The role line, in either language.'),
    p.num('size', 'Name size in pixels at the Latin scale.',
      { def: 72, min: 44, max: 160 }),
    p.num('y', 'Where the card bottom sits in the safe zone, 0 to 1.',
      { def: 0.85, min: 0.3, max: 1 }),
    p.color('accent', 'Accent bar colour.', { def: '#e0a526' }),
    p.color('panel', 'Card colour: a designed card, not a plate.',
      { def: '#111418' }),
    p.color('color', 'Text colour.', { def: '#ffffff' }),
    p.int('inFrames', 'Frames to wipe in.', { def: 14, min: 1, max: 60 }),
    p.int('outFrames', 'Frames to wipe out at the clip end; 0 to stay.',
      { def: 10, min: 0, max: 60 }),
  ],
  render,
  band: (pr, env) => {
    const h = lowerThirdHeight(pr.size, pr.role.lang);
    const bottom = env.safe.top + (env.canvas.height - env.safe.top
      - env.safe.bottom) * pr.y;
    const top = bottom - h;
    return { y0: top / env.canvas.height, y1: bottom / env.canvas.height,
      i0: top / env.canvas.height, i1: bottom / env.canvas.height };
  },
  check: (pr, env) => (pr.inFrames + pr.outFrames >= env.clipFrames
    ? [`property "inFrames": in ${pr.inFrames} and out ${pr.outFrames} `
      + `frames leave no time to read; the clip is ${env.clipFrames}`] : []),
});
