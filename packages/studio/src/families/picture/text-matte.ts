import { defineComponent } from '../../component';
import { ease, lerp, progress, stagger } from '../../core';
import type { Ctx, StudioNode } from '../../node';
import { p, type TextValue } from '../../props';
import { coverFit, need, sourceUrl } from '../../picturekit';
import {
  exitFade, fitPx, linesOf, safeHeight, safeWidth, textStyle, clampY,
} from '../../textkit';

interface Props {
  text: TextValue;
  source: string;
  size: number;
  y: number;
  panel: string;
  brightness: number;
  scale: number;
  focusY: number;
  driftX: number;
  outline: number;
  outlineColour: string;
  reveal: number;
  stagger: number;
  exitFrames: number;
}

/** Share of the picture to enlarge by `frame`: a slow, even drift. */
export const zoomAt = (pr: Pick<Props, 'scale'>, ctx: Ctx): number =>
  lerp(1, pr.scale, progress(ctx.frame, 0, ctx.length - 1));

function lineNode(
  pr: Props, ctx: Ctx, i: number, text: string, geo: {
    left: number; top: number; h: number; lines: number;
    style: Record<string, string | number>; }, k: number,
): StudioNode {
  const si = need(ctx, pr.source);
  const z = zoomAt(pr, ctx);
  const fit = coverFit(si.width, si.height, safeWidth(ctx),
    geo.h * geo.lines, 0.5, pr.focusY);
  fit.left += geo.left;
  fit.top += geo.top;
  const bw = fit.width * z;
  const bh = fit.height * z;
  const bx = fit.left - (bw - fit.width) / 2
    + pr.driftX * progress(ctx.frame, 0, ctx.length - 1) - geo.left;
  const by = fit.top - (bh - fit.height) / 2 - (geo.top + i * geo.h);
  const rtl = pr.text.lang === 'ar';
  const cut = (1 - k) * 100;
  return { key: `line${i}`, tag: 'div', ink: true, text,
    lang: pr.text.lang, dir: rtl ? 'rtl' : 'ltr',
    style: { ...geo.style, position: 'absolute', left: geo.left,
      top: geo.top + i * geo.h, width: safeWidth(ctx), height: geo.h,
      textAlign: 'center', color: 'transparent',
      WebkitTextFillColor: 'transparent',
      WebkitTextStroke: pr.outline > 0
        ? `${pr.outline}px ${pr.outlineColour}` : '0',
      backgroundImage: `url(${sourceUrl(si, ctx, ctx.frame)})`,
      backgroundRepeat: 'no-repeat',
      backgroundSize: `${bw}px ${bh}px`,
      backgroundPosition: `${bx}px ${by}px`,
      WebkitBackgroundClip: 'text', backgroundClip: 'text',
      filter: `brightness(${pr.brightness})`,
      clipPath: rtl ? `inset(0 0 0 ${cut}%)` : `inset(0 ${cut}% 0 0)` } };
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const size = fitPx(ctx, pr.text, pr.size, safeWidth(ctx));
  const style = textStyle(ctx, pr.text.lang, size, { color: '#ffffff',
    lineHeight: pr.text.lang === 'ar' ? 1.3 : 1.0 });
  const lines = linesOf(pr.text.text);
  const h = Number(style.fontSize) * Number(style.lineHeight);
  const y = clampY(ctx, pr.y, h * lines.length);
  const top = ctx.safe.top + safeHeight(ctx) * y - (h * lines.length) / 2;
  const st = stagger({ count: lines.length, each: pr.stagger });
  const geo = { left: ctx.safe.left, top, h, lines: lines.length, style };
  const nodes = lines.map((t, i) => lineNode(pr, ctx, i, t, geo,
    ease('expoOut', progress(ctx.frame - (st.starts[i] ?? 0), 0,
      pr.reveal))));
  const back: StudioNode = { key: 'panel', tag: 'div', style: {
    position: 'absolute', left: 0, top: 0, width: ctx.canvas.width,
    height: ctx.canvas.height, background: pr.panel } };
  return [{ key: 'matte', tag: 'div', children: [back, ...nodes],
    style: { position: 'absolute', left: 0, top: 0, opacity:
      exitFade(ctx, pr.exitFrames), width: ctx.canvas.width,
    height: ctx.canvas.height } }];
}

export const textMatte = defineComponent<Props>({
  meta: {
    id: 'text-matte',
    family: 'picture',
    purpose: 'A heavy word as a window onto the picture: footage or a '
      + 'photograph, slowly drifting and growing, shows only through the '
      + 'letters; around them is a solid panel colour that belongs to '
      + 'the layout. Lines open from the reading-start side, one after '
      + 'the other; Arabic is set whole by the renderer, never split.',
    notFor: 'Thin or small type (the picture breaks the letter edge: '
      + 'size 240 or more, bold); a picture with no tonal difference '
      + 'from the panel (pick a panel colour far from the picture\'s '
      + 'tones, or lower brightness); body copy; a word that must be '
      + 'read at a glance over a busy picture.',
    languages: ['en', 'ar'],
    example: {
      from: 0, to: 89,
      props: { text: { text: 'SUMMER', lang: 'en' }, source: 'scene',
        size: 300, panel: '#f2ede4', brightness: 0.85 },
    },
  },
  props: [
    p.text('text', 'The words; \\n starts a new line, each opens in turn.'),
    p.source('source', 'Id of a photograph, image or footage source.'),
    p.num('size', 'Pixels at the Latin scale, fitted to the safe width.',
      { def: 320, min: 240, max: 700 }),
    p.num('y', 'Vertical centre in the safe zone, 0 to 1.',
      { def: 0.5, min: 0, max: 1 }),
    p.color('panel', 'Solid colour around the letters; far from the '
      + 'picture\'s tones.', { def: '#f2ede4' }),
    p.num('brightness', 'Brightness of the picture inside the letters.',
      { def: 0.9, min: 0.5, max: 1.3 }),
    p.num('scale', 'Scale the picture reaches by the last frame.',
      { def: 1.12, min: 1, max: 1.3 }),
    p.num('focusY', 'Which part of the picture shows in the letters: 0 '
      + 'top, 1 bottom.', { def: 0.5, min: 0, max: 1 }),
    p.num('driftX', 'Pixels the picture slides sideways over the clip.',
      { def: 40, min: -200, max: 200 }),
    p.num('outline', 'Pixels of an outline round the letters; 0 for '
      + 'none.', { def: 0, min: 0, max: 3 }),
    p.color('outlineColour', 'Colour of that outline.',
      { def: '#14110f' }),
    p.int('reveal', 'Frames each line takes to open.',
      { def: 18, min: 6, max: 60 }),
    p.num('stagger', 'Frames between one line and the next.',
      { def: 4, min: 0, max: 12 }),
    p.int('exitFrames', 'Frames of fade at the clip end.',
      { def: 0, min: 0, max: 60 }),
  ],
  render,
});
