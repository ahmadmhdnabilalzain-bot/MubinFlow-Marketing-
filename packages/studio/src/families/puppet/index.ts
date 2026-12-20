import { defineComponent } from '../../component';
import type { Family } from '../../family';
import type { Ctx, StudioNode } from '../../node';
import { need, sourceUrl } from '../../picturekit';
import { p } from '../../props';
import { safeHeight, safeWidth } from '../../textkit';
import { ellipse, toD } from '../graphics/pathkit';
import { layer } from '../graphics/strokekit';
import { CASES, RIG } from './cases';
import {
  anglesAt, missingFor, parseTracks, presetTracks, PRESETS, validateTracks,
  type Track,
} from './pose';
import {
  mul, parseRig, worldMatrices, type Mat, type Rig, type RigLayer,
} from './rig';

interface Props {
  rig: string;
  motion: string;
  tracks?: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

const css = (m: Mat) => `matrix(${m.map((v) => +v.toFixed(5)).join(',')})`;

function shapeD(l: RigLayer): string {
  const [x, y, w, h] = l.box;
  if (l.kind === 'ellipse') return toD(ellipse({ x, y, w, h }));
  if (l.kind === 'rect') return `M${x} ${y}h${w}v${h}h${-w}Z`;
  return l.d ?? '';
}

function tracksOf(pr: Props, rig: Rig, len: number): Track[] {
  return pr.motion === 'tracks'
    ? parseTracks(pr.tracks ?? '[]', rig) : presetTracks(pr.motion, rig, len);
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const rig = parseRig(pr.rig);
  const angles = anglesAt(rig, tracksOf(pr, rig, ctx.length), ctx.frame,
    ctx.fps);
  const world = worldMatrices(rig, angles);
  const bw = safeWidth(ctx) * pr.w;
  const bh = safeHeight(ctx) * pr.h;
  const s = Math.min(bw / rig.size[0], bh / rig.size[1]);
  const left = ctx.safe.left + safeWidth(ctx) * pr.x
    + (bw - rig.size[0] * s) / 2;
  const top = ctx.safe.top + safeHeight(ctx) * pr.y
    + (bh - rig.size[1] * s) / 2;
  const fit: Mat = [s, 0, 0, s, left, top];
  const { width, height } = ctx.canvas;
  return [...rig.layers].sort((a, b) => a.order - b.order).map((l) => {
    const m = mul(fit, world[l.joint] as Mat);
    if (l.kind === 'image') {
      const si = need(ctx, l.source as string);
      const at = mul(m, [1, 0, 0, 1, l.box[0], l.box[1]]);
      return { key: `puppet-${l.id}`, tag: 'img', src: sourceUrl(si, ctx,
        ctx.frame), style: { position: 'absolute', left: 0, top: 0,
        width: l.box[2], height: l.box[3], transformOrigin: '0 0',
        transform: css(at) } } as StudioNode;
    }
    return layer(`puppet-${l.id}`, width, height, [{ key: `g-${l.id}`,
      tag: 'g', attrs: { transform: css(m) }, children: [{ key: `d-${l.id}`,
        tag: 'path', attrs: { d: shapeD(l), fill: l.fill ?? '#888' } }] }]);
  });
}

export const puppet = defineComponent<Props>({
  meta: {
    id: 'puppet',
    family: 'puppet',
    purpose: 'A flat character made of layers on joints: a hand waves, '
      + 'a head nods, a cloth tail swings and settles. The rig is JSON '
      + '(joints with pivots and limits, layers hung on joints); the '
      + 'layers may be drawn shapes or pictures from the composition.',
    notFor: 'Lip sync; a character the brand has not cleared; a figure '
      + 'whose layers were not cut apart cleanly.',
    languages: ['en', 'ar'],
    example: { from: 0, to: 71,
      props: { rig: RIG, motion: 'wave-nod' } },
  },
  props: [
    p.str('rig', 'Rig JSON: size, joints (id, parent, pivot, min, max, '
      + 'rest, spring) and layers (id, joint, kind, box, source, fill, d).'),
    p.oneOf('motion', 'Motion: wave, nod, wave-nod, still, or tracks '
      + '(your own).', [...PRESETS, 'tracks'], 'wave-nod'),
    p.str('tracks', 'For motion tracks: JSON list of {joint, keys: '
      + '[{f, a, ease}]}; angles in degrees from rest.', { optional: true }),
    p.num('x', 'Box left in the safe zone, 0 to 1.',
      { def: 0.1, min: 0, max: 1 }),
    p.num('y', 'Box top in the safe zone, 0 to 1.',
      { def: 0.05, min: 0, max: 1 }),
    p.num('w', 'Box width, share of the safe width.',
      { def: 0.8, min: 0.05, max: 1 }),
    p.num('h', 'Box height, share of the safe height.',
      { def: 0.9, min: 0.05, max: 1 }),
  ],
  render,
  check: (pr, env) => {
    let rig: Rig;
    try { rig = parseRig(pr.rig); } catch (e) {
      return [`property "rig": ${(e as Error).message}`];
    }
    try {
      const why = validateTracks(tracksOf(pr, rig, env.clipFrames), rig);
      if (why.length) {
        return [`property "motion": clip too short for "${pr.motion}": `
          + why.join('; ')];
      }
    } catch (e) {
      return [`property "motion": ${(e as Error).message}`];
    }
    const miss = missingFor(pr.motion, rig);
    return miss.length ? [`property "motion": motion "${pr.motion}" needs `
      + `a joint named "${miss[0]}"`] : [];
  },
});

export const family: Family = {
  id: 'puppet',
  title: 'Layered 2D character rig',
  components: [puppet],
  cases: CASES,
  joins: [],
  moves: [],
  finishes: [],
};
