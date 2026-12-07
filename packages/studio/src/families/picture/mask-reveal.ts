import { defineComponent } from '../../component';
import { ease, lerp, progress, type EaseName } from '../../core';
import type { Ctx, StudioNode } from '../../node';
import { p } from '../../props';
import { coverFit, need, sourceUrl } from '../../picturekit';
import {
  revealState, type Grow, type RevealState, type Shape,
} from './reveal-geometry';

interface Props {
  source: string;
  shape: Shape;
  grow: Grow;
  reading: 'ltr' | 'rtl';
  originX: number;
  originY: number;
  frames: number;
  radius: number;
  inset: number;
  feather: number;
  openEase: EaseName;
  innerScale: number;
  settle: number;
  line: number;
  lineColour: string;
  backdrop?: string;
  focusX: number;
  focusY: number;
  moveEase: EaseName;
  push: number;
}

const px = (n: number): string => `${n.toFixed(2)}px`;

/** CSS that keeps only the open shape of the picture. */
function clipStyle(s: RevealState, w: number, h: number)
  : Record<string, string | number> {
  if (s.shape !== 'circle') {
    const t = Math.max(0, s.top);
    const b = Math.max(0, h - s.bottom);
    const l = Math.max(0, s.left);
    const r = Math.max(0, w - s.right);
    return { clipPath: `inset(${px(t)} ${px(r)} ${px(b)} ${px(l)} `
      + `round ${px(s.radius)})` };
  }
  if (s.feather <= 0) {
    return { clipPath: `circle(${px(s.r)} at ${px(s.cx)} ${px(s.cy)})` };
  }
  const inner = Math.max(0, s.r - s.feather);
  const g = `radial-gradient(circle at ${px(s.cx)} ${px(s.cy)}, #000 `
    + `${px(inner)}, transparent ${px(s.r)})`;
  return { maskImage: g, WebkitMaskImage: g };
}

function frameLine(pr: Props, s: RevealState): StudioNode[] {
  if (pr.line <= 0 || s.k <= 0) return [];
  const fade = pr.inset > 0 ? 1 : 1 - progress(s.k, 0.8, 0.2) ** 2;
  const circle = s.shape === 'circle';
  const box = circle
    ? { left: s.cx - s.r, top: s.cy - s.r, width: s.r * 2, height: s.r * 2,
      borderRadius: '50%' }
    : { left: s.left, top: s.top, width: Math.max(0, s.right - s.left),
      height: Math.max(0, s.bottom - s.top), borderRadius: s.radius };
  return [{ key: 'line', tag: 'div', style: { position: 'absolute',
    boxSizing: 'border-box', border: `${pr.line}px solid ${pr.lineColour}`,
    opacity: fade, ...box } }];
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const { width: w, height: h } = ctx.canvas;
  const si = need(ctx, pr.source);
  const s = revealState({ shape: pr.shape, grow: pr.grow, width: w,
    height: h, ox: pr.originX, oy: pr.originY, rtl: pr.reading === 'rtl',
    frame: ctx.frame, frames: pr.frames, inset: pr.inset,
    radius: pr.radius, feather: pr.feather, curve: pr.openEase });
  const fit = coverFit(si.width, si.height, w, h, pr.focusX, pr.focusY);
  const settle = ease('emphasised', progress(ctx.frame, 0, pr.settle));
  const drift = ease(pr.moveEase, progress(ctx.frame, 0, ctx.length - 1));
  const scale = lerp(pr.innerScale, 1, settle) * lerp(1, pr.push, drift);
  const img: StudioNode = { key: 'img', tag: 'img',
    src: sourceUrl(si, ctx, ctx.frame),
    style: { position: 'absolute', left: fit.left, top: fit.top,
      width: fit.width, height: fit.height, transform: `scale(${scale})` } };
  const open: StudioNode = { key: 'open', tag: 'div', children: [img],
    style: { position: 'absolute', left: 0, top: 0, width: w, height: h,
      overflow: 'hidden', ...clipStyle(s, w, h) } };
  const back: StudioNode[] = pr.backdrop ? [{ key: 'back', tag: 'div',
    style: { position: 'absolute', left: 0, top: 0, width: w, height: h,
      background: pr.backdrop } }] : [];
  return [{ key: 'reveal', tag: 'div', style: { position: 'absolute',
    left: 0, top: 0, width: w, height: h },
  children: [...back, open, ...frameLine(pr, s)] }];
}

export const maskReveal = defineComponent<Props>({
  meta: {
    id: 'mask-reveal',
    family: 'picture',
    purpose: 'A shape opens to show the picture: a rounded box, a '
      + 'circle or a slit grows from a point, a line or the reading-start '
      + 'edge, and the picture inside settles from a slightly larger '
      + 'scale. An optional line traces the edge as it opens.',
    notFor: 'A reveal on every shot (use it to open a piece or a '
      + 'section); an edge that cuts through a face (move the origin); '
      + 'text (it is not clipped by the shape).',
    languages: ['en', 'ar'],
    example: {
      from: 0, to: 89,
      props: { source: 'scene', shape: 'rounded', grow: 'line',
        originY: 0.5, radius: 56, line: 3 },
    },
  },
  props: [
    p.source('source', 'Id of a photograph, image or footage source.'),
    p.oneOf('shape', 'rounded: a box with round corners; circle: an '
      + 'iris; slit: a full-width opening.', ['rounded', 'circle', 'slit'],
    'rounded'),
    p.oneOf('grow', 'point: both ways at once; line: wide first, then '
      + 'tall; edge: a wipe from the reading-start edge.',
    ['point', 'line', 'edge'], 'point'),
    p.oneOf('reading', 'Reading direction; sets which edge "edge" opens '
      + 'from.', ['ltr', 'rtl'], 'ltr'),
    p.num('originX', 'Where it opens from, 0 left to 1 right.',
      { def: 0.5, min: 0, max: 1 }),
    p.num('originY', 'Where it opens from, 0 top to 1 bottom.',
      { def: 0.5, min: 0, max: 1 }),
    p.int('frames', 'Frames the opening takes (12 to 18 reads quick, '
      + '30 is calm).', { def: 18, min: 6, max: 60 }),
    p.num('radius', 'Corner radius in pixels while open; it closes to a '
      + 'square at full bleed.', { def: 48, min: 0, max: 480 }),
    p.num('inset', 'Pixels left between the shape and the canvas edge at '
      + 'rest; 0 is full bleed.', { def: 0, min: 0, max: 200 }),
    p.num('feather', 'Soft edge of a circle, as per cent of the '
      + 'height.', { def: 0, min: 0, max: 4 }),
    p.ease('openEase', 'Curve of the opening: emphasised is quick then '
      + 'long; standard and expoOut suit a circle that must be seen.',
    'emphasised'),
    p.num('innerScale', 'Scale of the picture when the shape starts, '
      + 'settling to 1 (the lens feel).', { def: 1.1, min: 1, max: 1.3 }),
    p.int('settle', 'Frames the picture takes to settle.',
      { def: 24, min: 1, max: 90 }),
    p.num('line', 'Pixels of the line tracing the edge; 0 for none.',
      { def: 0, min: 0, max: 8 }),
    p.color('lineColour', 'Colour of that line.', { def: '#ffffff' }),
    p.color('backdrop', 'Solid colour behind the shape; leave out to show '
      + 'what is below.', { optional: true }),
    p.num('focusX', 'Where a crop keeps the picture, 0 left to 1 right.',
      { def: 0.5, min: 0, max: 1 }),
    p.num('focusY', 'Where a crop keeps the picture, 0 top to 1 bottom.',
      { def: 0.5, min: 0, max: 1 }),
    p.ease('moveEase', 'Curve of the slow push after the opening.',
      'sineInOut'),
    p.num('push', 'Scale at the last frame of the clip; 1 is none.',
      { def: 1.04, min: 1, max: 1.25 }),
  ],
  render,
  check: (pr, env) => {
    const out: string[] = [];
    if (pr.frames > env.clipFrames) {
      out.push(`frames is ${pr.frames} but the clip has `
        + `${env.clipFrames}: the reveal would never finish.`);
    }
    if (pr.feather > 0 && pr.shape !== 'circle') {
      out.push('feather applies to the circle only; set it to 0.');
    }
    return out;
  },
});
