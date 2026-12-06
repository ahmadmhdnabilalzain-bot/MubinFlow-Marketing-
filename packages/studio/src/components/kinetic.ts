import { defineComponent } from '../component';
import {
  SPRING_CARD, SPRING_HOUSE, ease, lerp, progress, spring, springOvershoot,
  type EaseName,
} from '../easing';
import type { Ctx, StudioNode } from '../node';
import { p, type TextValue } from '../props';
import { PANEL_PROPS, bandOf, panelFor } from '../scrim';
import {
  exitFade, fitPx, safeBox, safeWidth, textStyle, widest,
} from '../textkit';

interface Props {
  text: TextValue;
  size: number;
  y: number;
  startScale: number;
  trackFrom: number;
  trackTo: number;
  settle: number;
  spring: 'house' | 'card';
  fade: EaseName;
  color: string;
  panel: 'none' | 'solid';
  panelColor: string;
  exitFrames: number;
}

const SPRINGS = { house: SPRING_HOUSE, card: SPRING_CARD };

/** Spring progress, paced so the house spring (14 frames at 30) takes
 * `settle` frames. */
function sprung(pr: Props, ctx: Ctx): number {
  return spring(SPRINGS[pr.spring], (ctx.frame / ctx.fps) * (14 / pr.settle));
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const over = 1 + springOvershoot(SPRINGS[pr.spring]);
  const size = fitPx(ctx, pr.text, pr.size, safeWidth(ctx) / over);
  const s = sprung(pr, ctx);
  const scale = lerp(pr.startScale, 1, s);
  const track = pr.text.lang === 'ar' ? 0
    : lerp(pr.trackFrom, pr.trackTo, ease('expoOut', progress(
      ctx.frame, 0, pr.settle)));
  const opacity = ease(pr.fade, progress(ctx.frame, 0, 8))
    * exitFade(ctx, pr.exitFrames);
  const h = size * Number(textStyle(ctx, pr.text.lang, size).lineHeight);
  const plateBox = panelFor(ctx, pr, { y: pr.y, w: widest(ctx, pr.text, size)
    * over, h, size, lang: pr.text.lang }, opacity);
  return [...plateBox, {
    key: 'line', tag: 'div', ink: true, text: pr.text.text,
    lang: pr.text.lang, dir: pr.text.lang === 'ar' ? 'rtl' : 'ltr',
    style: {
      ...safeBox(ctx, pr.y, { opacity, textAlign: 'center' }),
      ...textStyle(ctx, pr.text.lang, size,
        { color: pr.color, tracking: track }),
      transform: `translateY(-50%) scale(${scale})`,
    },
  }];
}

export const kineticLine = defineComponent<Props>({
  meta: {
    id: 'kinetic-line',
    family: 'type-in-motion',
    purpose: 'One line that tracks open and scales into place with a '
      + 'small eased overshoot; the line that carries a beat.',
    notFor: 'Several lines; Arabic tracking (Arabic scales only, its '
      + 'letters are never spaced); a settle longer than the reading '
      + 'time; a line that must also build by word (use headline).',
    languages: ['en', 'ar'],
    example: {
      from: 0, to: 59,
      props: { text: { text: 'Open every day', lang: 'en' }, size: 130,
        y: 0.5, spring: 'house' },
    },
  },
  props: [
    p.text('text', 'One line of words and its language.'),
    p.num('size', 'Pixels at the Latin scale.',
      { def: 130, min: 40, max: 400 }),
    p.num('y', 'Vertical centre in the safe zone, 0 to 1.',
      { def: 0.5, min: 0, max: 1 }),
    p.num('startScale', 'Scale at the first frame.',
      { def: 0.8, min: 0.2, max: 1 }),
    p.num('trackFrom', 'Latin letter-spacing in em at the first frame.',
      { def: 0.12, min: -0.1, max: 0.5 }),
    p.num('trackTo', 'Latin letter-spacing in em at rest.',
      { def: 0, min: -0.1, max: 0.5 }),
    p.int('settle', 'Frames to settle (spring pace and tracking).',
      { def: 14, min: 6, max: 45 }),
    p.oneOf('spring', 'Spring family: house has a 4 per cent overshoot, '
      + 'card has none.', ['house', 'card'], 'house'),
    p.ease('fade', 'Curve of the fade in.', 'standard'),
    p.color('color', 'Text colour.', { def: '#ffffff' }),
    p.int('exitFrames', 'Frames of fade at the clip end.',
      { def: 0, min: 0, max: 60 }),
    ...PANEL_PROPS,
  ],
  render,
  band: (pr, env) => bandOf(env, pr.y,
    pr.size * (pr.text.lang === 'ar' ? 1.3 : 1.08), pr.size),
  check: (pr, env) => (pr.text.text.includes('\n')
    ? ['property "text": kinetic-line is one line; use headline for '
      + 'several lines']
    : pr.settle >= env.clipFrames
      ? [`property "settle": ${pr.settle} frames, but the clip is `
        + `${env.clipFrames}`] : []),
});
