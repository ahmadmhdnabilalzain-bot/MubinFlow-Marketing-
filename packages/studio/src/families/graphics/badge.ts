import { defineComponent } from '../../component';
import { clamp, ease, lerp, progress } from '../../easing';
import { overshootOffset, overshootPeak, exitVelocity } from '../../core';
import type { Ctx, StudioNode } from '../../node';
import { p, type TextValue } from '../../props';
import {
  cssFamily, exitFade, fitPx, pickFont, safeHeight, safeWidth, textStyle,
} from '../../textkit';
import { shapePath, sizeOf, type Shape } from './badgekit';

interface Props {
  shape: Shape;
  figure: TextValue;
  caption?: TextValue;
  x: number;
  y: number;
  size: number;
  points: number;
  rotation: number;
  fill: string;
  color: string;
  shadow: number;
  entryScale: number;
  overshoot: number;
  popFrames: number;
  delay: number;
  exitFrames: number;
}

/** Scale at a frame: a pop in `popFrames`, then an overshoot of at most
 * `overshoot` (a share, 0 to 0.05) in the speed the pop arrived with. */
export function scaleAt(pr: Props, frame: number, fps = 30): number {
  const f = frame - pr.delay;
  if (f <= 0) return pr.entryScale;
  const curve = (t: number) => ease('decelerate', t);
  if (f < pr.popFrames) {
    return lerp(pr.entryScale, 1, curve(progress(f, 0, pr.popFrames)));
  }
  if (pr.overshoot <= 0) return 1;
  const v = exitVelocity(curve, 1 - pr.entryScale, pr.popFrames, fps);
  const peak = overshootPeak(v).offset;
  const k = peak > 0 ? pr.overshoot / peak : 0;
  return 1 + k * overshootOffset(v, (f - pr.popFrames) / fps);
}

function textBlock(pr: Props, ctx: Ctx, w: number, h: number): StudioNode {
  const inner = pr.shape === 'ribbon' || pr.shape === 'tag' ? w * 0.7
    : w * 0.66;
  const px = fitPx(ctx, pr.figure, Math.min(h * 0.4, 150), inner);
  const rows: StudioNode[] = [{ key: 'fig', tag: 'div', ink: true,
    text: pr.figure.text, lang: pr.figure.lang,
    dir: pr.figure.lang === 'ar' ? 'rtl' : 'ltr',
    style: textStyle(ctx, pr.figure.lang, px, { color: pr.color }) }];
  if (pr.caption) {
    rows.push({ key: 'cap', tag: 'div', ink: true, text: pr.caption.text,
      lang: pr.caption.lang, dir: pr.caption.lang === 'ar' ? 'rtl' : 'ltr',
      style: { ...textStyle(ctx, pr.caption.lang, px * 0.36,
        { color: pr.color, tracking: 0.08 }),
      fontFamily: cssFamily(pickFont(ctx.fonts, pr.caption.lang, 700)) } });
  }
  const side = pr.figure.lang === 'ar' ? -0.07 : 0.07;
  const nudge = pr.shape === 'tag' ? side : 0;
  return { key: 'text', tag: 'div', children: rows,
    style: { position: 'absolute', left: w * nudge, top: 0, width: w,
      height: h, display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center' } };
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const k = ctx.canvas.width / 1080;
  const [w, h] = sizeOf(pr.shape, pr.size * k);
  const rtl = pr.figure.lang === 'ar';
  const s = scaleAt(pr, ctx.frame, ctx.fps);
  const fade = exitFade(ctx, pr.exitFrames);
  const cx = ctx.safe.left + safeWidth(ctx) * pr.x;
  const cy = ctx.safe.top + safeHeight(ctx) * pr.y;
  const art: StudioNode = { key: 'art', tag: 'svg', attrs: { width: w,
    height: h, viewBox: `0 0 ${w} ${h}` },
  style: { position: 'absolute', left: 0, top: 0, overflow: 'visible' },
  children: [{ key: 'shape', tag: 'path', attrs: { fill: pr.fill,
    'fill-rule': 'evenodd',
    d: shapePath(pr.shape, w, h, pr.points, rtl) } }] };
  return [{ key: 'badge', tag: 'div', children: [art,
    textBlock(pr, ctx, w, h)],
  style: { position: 'absolute', left: cx - w / 2, top: cy - h / 2,
    width: w, height: h,
    opacity: fade * clamp((ctx.frame - pr.delay) / 3, 0, 1),
    transform: `rotate(${pr.rotation}deg) scale(${s * (0.9 + 0.1 * fade)})`,
    filter: `drop-shadow(0 ${10 * k}px ${18 * k}px `
      + `rgba(8,12,20,${pr.shadow}))` } }];
}

export const badge = defineComponent<Props>({
  meta: {
    id: 'gfx-badge',
    family: 'graphics',
    purpose: 'A circle, burst, ribbon or tag with a price or percentage '
      + 'that pops into place beside the product and then holds still.',
    notFor: 'A figure that is not true or not allowed in the market '
      + '(prices and discounts need sign-off); a price that changes '
      + 'while it is read; an idle wobble.',
    languages: ['en', 'ar'],
    example: {
      from: 0, to: 89,
      props: { shape: 'burst', figure: { text: '30%', lang: 'en' },
        caption: { text: 'OFF', lang: 'en' }, x: 0.75, y: 0.3,
        size: 360, rotation: -8 },
    },
  },
  props: [
    p.oneOf('shape', 'circle, burst, ribbon or tag.',
      ['circle', 'burst', 'ribbon', 'tag'], 'circle'),
    p.text('figure', 'The price or percentage; static once in.'),
    p.text('caption', 'A small word under it: off, new.',
      { optional: true }),
    p.num('x', 'Centre across the safe zone, 0 to 1.',
      { def: 0.5, min: 0, max: 1 }),
    p.num('y', 'Centre down the safe zone, 0 to 1.',
      { def: 0.5, min: 0, max: 1 }),
    p.num('size', 'Width of a circle or burst, px at 1080 wide.',
      { def: 340, min: 160, max: 560 }),
    p.int('points', 'Points of a burst, 12 to 24.',
      { def: 16, min: 12, max: 24 }),
    p.num('rotation', 'Degrees, -12 to 12.', { def: 0, min: -12, max: 12 }),
    p.color('fill', 'Badge colour.', { def: '#d92b3a' }),
    p.color('color', 'Text colour.', { def: '#ffffff' }),
    p.num('shadow', 'Shadow strength, 0.2 to 0.3.',
      { def: 0.25, min: 0, max: 0.4 }),
    p.num('entryScale', 'Scale it pops in from, 0.8 to 1.',
      { def: 0.8, min: 0.5, max: 1 }),
    p.num('overshoot', 'Overshoot of the pop, 0 to 0.05.',
      { def: 0.03, min: 0, max: 0.05 }),
    p.int('popFrames', 'Frames of the pop (9).',
      { def: 9, min: 3, max: 30 }),
    p.int('delay', 'Frames before the pop.',
      { def: 0, min: 0, max: 300 }),
    p.int('exitFrames', 'Frames of fade at the clip end.',
      { def: 6, min: 0, max: 60 }),
  ],
  render,
  check: (pr, env) => (pr.delay + pr.popFrames + 15 >= env.clipFrames
    ? [`property "delay": the badge is not at rest until frame `
      + `${pr.delay + pr.popFrames + 15}, but the clip is `
      + `${env.clipFrames}`] : []),
});
