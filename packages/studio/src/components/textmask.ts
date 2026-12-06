import { defineComponent } from '../component';
import { ease, progress } from '../easing';
import type { Ctx, StudioNode } from '../node';
import { p, type TextValue } from '../props';
import { coverFit, need, sourceUrl } from '../picturekit';
import {
  exitFade, fitPx, linesOf, safeHeight, safeWidth, textStyle,
} from '../textkit';

interface Props {
  text: TextValue;
  source: string;
  size: number;
  y: number;
  plate: string;
  plateOpacity: number;
  reveal: number;
  exitFrames: number;
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const si = need(ctx, pr.source);
  const size = fitPx(ctx, pr.text, pr.size, safeWidth(ctx));
  const style = textStyle(ctx, pr.text.lang, size, { color: '#ffffff' });
  const lines = linesOf(pr.text.text).length;
  const h = Number(style.fontSize) * Number(style.lineHeight) * lines;
  const left = ctx.safe.left;
  const top = ctx.safe.top + safeHeight(ctx) * pr.y - h / 2;
  const fit = coverFit(si.width, si.height, ctx.canvas.width,
    ctx.canvas.height);
  const k = ease('expoOut', progress(ctx.frame, 0, pr.reveal));
  const fade = exitFade(ctx, pr.exitFrames);
  const letters: StudioNode = { key: 'letters', tag: 'div', ink: true,
    text: pr.text.text, lang: pr.text.lang,
    dir: pr.text.lang === 'ar' ? 'rtl' : 'ltr',
    style: { ...style, position: 'absolute', left, top,
      width: safeWidth(ctx), height: h, textAlign: 'center',
      color: 'transparent', WebkitTextFillColor: 'transparent',
      backgroundImage: `url(${sourceUrl(si, ctx, ctx.frame)})`,
      backgroundRepeat: 'no-repeat', backgroundSize:
        `${fit.width}px ${fit.height}px`,
      backgroundPosition: `${fit.left - left}px ${fit.top - top}px`,
      WebkitBackgroundClip: 'text', backgroundClip: 'text',
      clipPath: `inset(${(1 - k) * 100}% 0 0 0)` } };
  const plate: StudioNode = { key: 'plate', tag: 'div',
    style: { position: 'absolute', left: 0, top: 0,
      width: ctx.canvas.width, height: ctx.canvas.height,
      background: pr.plate,
      opacity: pr.plateOpacity * Math.min(1, k * 2) } };
  return [{ key: 'mask', tag: 'div', children: [plate, letters],
    style: { position: 'absolute', left: 0, top: 0, opacity: fade,
      width: ctx.canvas.width, height: ctx.canvas.height } }];
}

export const textMask = defineComponent<Props>({
  meta: {
    id: 'text-mask',
    family: 'type-in-motion',
    purpose: 'Giant letters filled with the picture: footage or a '
      + 'photograph shows through the words, over a dimming plate.',
    notFor: 'Small or thin type (the picture breaks the letter edge: '
      + 'use 200 px or more and a bold weight); Arabic split into '
      + 'letters; body copy.',
    languages: ['en', 'ar'],
    example: {
      from: 0, to: 59,
      props: { text: { text: 'DAWN', lang: 'en' }, source: 'scene',
        size: 360, y: 0.5 },
    },
  },
  props: [
    p.text('text', 'The words; \\n breaks a line.'),
    p.source('source', 'Id of a photograph, image or footage source.'),
    p.num('size', 'Pixels at the Latin scale, fitted to the safe width.',
      { def: 360, min: 200, max: 700 }),
    p.num('y', 'Vertical centre in the safe zone, 0 to 1.',
      { def: 0.5, min: 0, max: 1 }),
    p.color('plate', 'Colour of the plate that dims what is behind.',
      { def: '#000000' }),
    p.num('plateOpacity', 'Opacity of the plate.',
      { def: 0.55, min: 0, max: 1 }),
    p.int('reveal', 'Frames the letters take to open from the bottom.',
      { def: 20, min: 1, max: 90 }),
    p.int('exitFrames', 'Frames of fade at the clip end.',
      { def: 0, min: 0, max: 60 }),
  ],
  render,
});
