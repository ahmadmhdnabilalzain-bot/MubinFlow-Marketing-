import { defineComponent } from '../component';
import { ease, progress } from '../easing';
import type { Ctx, StudioNode } from '../node';
import { p } from '../props';
import { need, sourceUrl } from '../picturekit';
import { exitFade } from '../textkit';

interface Props {
  source: string;
  x: number;
  y: number;
  width: number;
  opacity: number;
  blend: 'normal' | 'screen' | 'add' | 'multiply';
  loop: boolean;
  fadeIn: number;
  exitFrames: number;
}

const MODES = { normal: 'normal', screen: 'screen', add: 'plus-lighter',
  multiply: 'multiply' } as const;

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const si = need(ctx, pr.source);
  const w = ctx.canvas.width * pr.width;
  const h = (w * si.height) / si.width;
  const seconds = ctx.frame / ctx.fps;
  const span = si.count > 0 && si.fps > 0 ? si.count / si.fps : 0;
  const t = pr.loop && span > 0 ? seconds % span : seconds;
  const url = sourceUrl(si, ctx, t * ctx.fps);
  const fade = pr.fadeIn > 0
    ? ease('standard', progress(ctx.frame, 0, pr.fadeIn)) : 1;
  return [{ key: 'overlay', tag: 'img', src: url,
    style: { position: 'absolute', width: w, height: h,
      left: ctx.canvas.width * pr.x - w / 2,
      top: ctx.canvas.height * pr.y - h / 2,
      opacity: pr.opacity * fade * exitFade(ctx, pr.exitFrames),
      mixBlendMode: MODES[pr.blend] } }];
}

export const overlay = defineComponent<Props>({
  meta: {
    id: 'overlay',
    family: 'picture',
    purpose: 'A picture placed over or under the rest: a numbered image '
      + 'sequence or a video with alpha (a 3D render, a particle pass, '
      + 'a product cut-out) or a still, positioned, scaled and blended. '
      + 'Transparent pixels show what is behind.',
    notFor: 'A full-frame background (use picture, which crops and '
      + 'measures a scrim); anything that must be re-timed (frames are '
      + 'read at the source rate); text.',
    languages: ['en', 'ar'],
    example: {
      from: 0, to: 89,
      props: { source: 'scene', x: 0.5, y: 0.5, width: 0.6,
        blend: 'normal', fadeIn: 8 },
    },
  },
  props: [
    p.source('source', 'Id of a sequence, footage, photograph or image '
      + 'source (declare alpha for footage that carries it).'),
    p.num('x', 'Centre across the frame, 0 left to 1 right.',
      { def: 0.5, min: -0.5, max: 1.5 }),
    p.num('y', 'Centre down the frame, 0 top to 1 bottom.',
      { def: 0.5, min: -0.5, max: 1.5 }),
    p.num('width', 'Width as a share of the frame width.',
      { def: 1, min: 0.05, max: 3 }),
    p.num('opacity', 'Opacity, 0 to 1.', { def: 1, min: 0, max: 1 }),
    p.oneOf('blend', 'How it joins what is behind; screen and add suit '
      + 'light and glow on black.',
    ['normal', 'screen', 'add', 'multiply'], 'normal'),
    p.bool('loop', 'Repeat a sequence or footage shorter than the clip.',
      { def: false }),
    p.int('fadeIn', 'Frames to fade in; 0 for a cut.',
      { def: 0, min: 0, max: 60 }),
    p.int('exitFrames', 'Frames of fade at the clip end.',
      { def: 0, min: 0, max: 60 }),
  ],
  render,
});
