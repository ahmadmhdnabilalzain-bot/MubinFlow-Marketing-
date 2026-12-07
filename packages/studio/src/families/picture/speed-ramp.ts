import { defineComponent } from '../../component';
import { ease, lerp, progress, type EaseName } from '../../core';
import type { Ctx, StudioNode } from '../../node';
import { p } from '../../props';
import { coverFit, need, sourceUrl } from '../../picturekit';
import { marks, slowness, sourceFrame, type Speed } from './speed-curve';

interface Props extends Speed {
  source: string;
  startFrame: number;
  blend: 'nearest' | 'blend';
  slowZoom: number;
  moveEase: EaseName;
  focusX: number;
  focusY: number;
}

const wrap = { position: 'absolute', left: 0, top: 0, overflow: 'hidden' };

function frameNode(
  key: string, url: string, fit: ReturnType<typeof coverFit>, scale: number,
  opacity: number,
): StudioNode {
  return { key, tag: 'img', src: url, style: { position: 'absolute',
    left: fit.left, top: fit.top, width: fit.width, height: fit.height,
    transform: `scale(${scale})`, opacity } };
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const si = need(ctx, pr.source);
  const { width: w, height: h } = ctx.canvas;
  const fit = coverFit(si.width, si.height, w, h, pr.focusX, pr.focusY);
  const src = pr.startFrame + sourceFrame(pr, ctx.frame);
  const zoom = ease(pr.moveEase, slowness(pr, ctx.frame));
  const scale = lerp(1, pr.slowZoom, zoom);
  const at = (n: number): string => sourceUrl(si, ctx, n);
  const lo = Math.floor(src + 1e-6);
  const mix = pr.blend === 'blend' ? src - lo : 0;
  const kids = [frameNode('a', at(lo), fit, scale, 1)];
  if (mix > 1e-3) kids.push(frameNode('b', at(lo + 1), fit, scale, mix));
  return [{ key: 'ramp', tag: 'div', children: kids,
    style: { ...wrap, width: w, height: h } }];
}

export const speedRamp = defineComponent<Props>({
  meta: {
    id: 'speed-ramp',
    family: 'picture',
    purpose: 'Footage that changes speed inside one clip: it runs at '
      + 'its own pace, eases down into a slow hero moment (with a slight '
      + 'push-in) and eases back out. Rates move on smooth ramps; the '
      + 'frame shown is the exact integral of the rate, so nothing '
      + 'repeats or skips outside the ramp.',
    notFor: 'A photograph (it needs frames); slowing footage below 25 '
      + 'per cent unless it was shot at a high frame rate (blend smears, '
      + 'nearest stutters); a ramp on every shot; sound (the audio is '
      + 'not re-timed here: cue a hit on the slow-in frame).',
    languages: ['en', 'ar'],
    example: {
      from: 0, to: 119,
      props: { source: 'scene', rateIn: 1.4, rateSlow: 0.3, rateOut: 1,
        lead: 20, ramp: 9, slow: 30, slowZoom: 1.08 },
    },
  },
  props: [
    p.source('source', 'Id of a footage source.'),
    p.num('rateIn', 'Speed before the ramp, as a multiple of normal '
      + '(1 is 100 per cent).', { def: 1.2, min: 0.5, max: 4 }),
    p.num('rateSlow', 'Speed in the slow part (0.3 is 30 per cent).',
      { def: 0.3, min: 0.1, max: 1 }),
    p.num('rateOut', 'Speed after the ramp back.',
      { def: 1, min: 0.5, max: 4 }),
    p.int('lead', 'Frames at the first speed before the ramp down.',
      { def: 18, min: 0, max: 300 }),
    p.int('ramp', 'Frames of each ramp (6 to 15).',
      { def: 9, min: 6, max: 15 }),
    p.int('slow', 'Frames held in the slow part (12 to 45).',
      { def: 30, min: 6, max: 90 }),
    p.oneOf('blend', 'nearest repeats the closest source frame; blend '
      + 'mixes two neighbours (smoother below 100 per cent).',
    ['nearest', 'blend'], 'blend'),
    p.num('startFrame', 'Source frame the clip starts at.',
      { def: 0, min: 0, max: 100000 }),
    p.num('slowZoom', 'Scale reached in the slow part; 1 is none.',
      { def: 1.06, min: 1, max: 1.2 }),
    p.ease('moveEase', 'Curve of that zoom against the slowing.',
      'sineInOut'),
    p.num('focusX', 'Where a crop keeps the picture, 0 left to 1 right.',
      { def: 0.5, min: 0, max: 1 }),
    p.num('focusY', 'Where a crop keeps the picture, 0 top to 1 bottom.',
      { def: 0.5, min: 0, max: 1 }),
  ],
  render,
  check: (pr, env) => {
    const [, , , end] = marks(pr);
    const out: string[] = [];
    if (end > env.clipFrames) {
      out.push(`lead, two ramps and the slow part take ${end} frames but `
        + `the clip has ${env.clipFrames}: shorten them.`);
    }
    if (pr.rateSlow >= Math.min(pr.rateIn, pr.rateOut)) {
      out.push('rateSlow must be below rateIn and rateOut, or there is '
        + 'no slow part.');
    }
    return out;
  },
});
