import { defineComponent } from '../../component';
import { ease, lerp, progress } from '../../core';
import type { Ctx, StudioNode } from '../../node';
import { p } from '../../props';
import { coverFit, need, sourceUrl } from '../../picturekit';

interface Props {
  plate: string;
  source: string;
  alpha: boolean;
  x: number;
  y: number;
  width: number;
  contact: number;
  cast: number;
  castSkew: number;
  reflection: number;
  rim: number;
  brightness: number;
  saturation: number;
  enter: number;
  push: number;
}

/** Box of the cutout: its base sits on the line y, centred on x. */
export function cutoutBox(
  sw: number, sh: number, cw: number, ch: number, pr: Pick<Props,
    'x' | 'y' | 'width'>,
): { left: number; top: number; w: number; h: number } {
  const w = cw * pr.width;
  const h = (w * sh) / sw;
  return { left: cw * pr.x - w / 2, top: ch * pr.y - h, w, h };
}

type Css = Record<string, string | number>;

/** A black copy of the cutout, squashed or skewed onto the surface. */
function shade(key: string, url: string, b: ReturnType<typeof cutoutBox>,
  css: Css): StudioNode {
  return { key, tag: 'img', src: url, style: { position: 'absolute',
    left: b.left, top: b.top, width: b.w, height: b.h,
    transformOrigin: '50% 100%', ...css } };
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const { width: cw, height: ch } = ctx.canvas;
  const plate = need(ctx, pr.plate);
  const cut = need(ctx, pr.source);
  if (cut.kind === 'image' && /\.jpe?g$/i.test(cut.url)) {
    throw new Error(`source "${pr.source}" is a JPEG: a cut-out needs a `
      + 'PNG or WebP with transparency, supplied by the host');
  }
  const url = sourceUrl(cut, ctx, ctx.frame);
  const e = ease('emphasised', progress(ctx.frame, 0, pr.enter));
  const b = cutoutBox(cut.width, cut.height, cw, ch, pr);
  const rise = lerp(24, 0, e);
  const fit = coverFit(plate.width, plate.height, cw, ch);
  const k = ease('sineInOut', progress(ctx.frame, 0, ctx.length - 1));
  const back: StudioNode = { key: 'plate', tag: 'img',
    src: sourceUrl(plate, ctx, ctx.frame), style: { position: 'absolute',
      left: fit.left, top: fit.top, width: fit.width, height: fit.height,
      transform: `scale(${lerp(1, pr.push, k)})` } };
  const black = 'brightness(0)';
  const kids: StudioNode[] = [back,
    shade('cast', url, b, { filter: `${black} blur(14px)`,
      opacity: pr.cast * e, transform: `skewX(${-pr.castSkew}deg) `
        + 'scaleY(-0.3)' }),
    shade('contact', url, b, { filter: `${black} blur(${cw * 0.008}px)`,
      opacity: pr.contact * e, transform: `translateY(${b.h * 0.04}px) `
        + 'scaleX(1.06) scaleY(0.06)' }),
    shade('reflect', url, b, { opacity: pr.reflection * e,
      transform: 'scaleY(-1)', transformOrigin: '50% 100%',
      top: b.top + b.h, WebkitMaskImage: 'linear-gradient(to top, '
        + 'rgba(0,0,0,0.9), transparent 55%)' }),
    shade('item', url, b, { opacity: Math.min(1, e * 1.6),
      transform: `translateY(${rise}px)`, filter: `brightness(`
        + `${pr.brightness}) saturate(${pr.saturation}) drop-shadow(0 -2px `
        + `0 rgba(255,255,255,${pr.rim}))` })];
  return [{ key: 'scene', tag: 'div', children: kids, style: {
    position: 'absolute', left: 0, top: 0, width: cw, height: ch,
    overflow: 'hidden' } }];
}

export const cutoutInScene = defineComponent<Props>({
  meta: {
    id: 'cutout-in-scene',
    family: 'picture',
    purpose: 'A product cut-out (a transparent image the host supplies) '
      + 'set on a plate photograph so it sits there: a soft contact '
      + 'shadow under its base, a longer cast shadow, a faint fading '
      + 'reflection, a thin rim light and a brightness and saturation '
      + 'match to the plate. It rises into place as it arrives.',
    notFor: 'Cutting a subject out of a photograph (the studio has no '
      + 'segmentation: supply the transparent file); a drawn stand-in '
      + 'for a real product; a cut-out whose base is not its lowest '
      + 'edge (crop it tight first); a plate with no floor or surface.',
    languages: ['en', 'ar'],
    example: {
      from: 0, to: 89,
      props: { plate: 'scene', source: 'scene', alpha: true, x: 0.5,
        y: 0.62, width: 0.4 },
    },
  },
  props: [
    p.source('plate', 'Id of the photograph the product is set on.'),
    p.source('source', 'Id of the transparent cut-out image (PNG or '
      + 'WebP), cropped tight so its base is its lowest edge.'),
    p.bool('alpha', 'Must be true: you confirm the cut-out source '
      + 'carries real transparency. Without a cut-out the effect is '
      + 'refused, not faked.', { def: false }),
    p.num('x', 'Centre of the product across the frame, 0 to 1.',
      { def: 0.5, min: 0, max: 1 }),
    p.num('y', 'Where its base rests down the frame, 0 to 1: the '
      + 'surface line of the plate.', { def: 0.62, min: 0.2, max: 0.95 }),
    p.num('width', 'Product width as a share of the frame.',
      { def: 0.45, min: 0.1, max: 0.9 }),
    p.num('contact', 'Opacity of the contact shadow (0.35 to 0.55 reads '
      + 'as grounded).', { def: 0.6, min: 0, max: 0.8 }),
    p.num('cast', 'Opacity of the cast shadow (0.15 to 0.3).',
      { def: 0.22, min: 0, max: 0.5 }),
    p.num('castSkew', 'Degrees the cast shadow leans away from the '
      + 'light.', { def: 28, min: 0, max: 60 }),
    p.num('reflection', 'Opacity of the reflection; 0 on a matt '
      + 'surface, up to 0.25 on gloss.', { def: 0.12, min: 0, max: 0.25 }),
    p.num('rim', 'Opacity of the rim light on the top edge.',
      { def: 0.15, min: 0, max: 0.3 }),
    p.num('brightness', 'Brightness of the product to match the plate.',
      { def: 1, min: 0.6, max: 1.3 }),
    p.num('saturation', 'Saturation of the product to match the plate.',
      { def: 1, min: 0.5, max: 1.5 }),
    p.int('enter', 'Frames the product takes to arrive.',
      { def: 18, min: 6, max: 60 }),
    p.num('push', 'Scale of the plate at the last frame.',
      { def: 1.03, min: 1, max: 1.2 }),
  ],
  render,
  check: (pr) => (pr.alpha ? [] : ['alpha is false: a cut-out needs a '
    + 'transparent image supplied by the host (the studio cannot cut a '
    + 'subject out); set alpha to true once the cutout source is one.']),
});
