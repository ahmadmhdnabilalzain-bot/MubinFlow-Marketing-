// The one place every beat of a story stands in: the piece's picture,
// held behind the whole film (sharp when the beat is the scene, soft
// behind a phone or a card) and panned by the same camera that travels
// between the moments; over it a drifting grid and two moving lights.
import { defineComponent } from '../../component';
import { bezier } from '../../core';
import type { Ctx, StudioNode } from '../../node';
import { coverFit, need, sourceUrl } from '../../picturekit';
import { p } from '../../props';
import { LOOK_PROPS, alpha, box, framesOf, mix, type Look } from './kit';
import { TRAVEL, glide } from './world';

interface Props extends Look {
  beats: string; turn: number; source?: string; stations?: string;
  sharp?: string;
}

const SPOTS = [[180, 420], [900, 1100], [220, 1450], [860, 380],
  [540, 1000], [120, 900], [940, 700], [540, 620]] as const;

/** Where a light stands: it travels to each beat's spot and settles. */
function spot(frame: number, beats: number[], shift: number): number[] {
  const at = (i: number) => SPOTS[(i + shift) % SPOTS.length] ?? SPOTS[0];
  const i = Math.max(0, beats.filter((b) => b <= frame).length - 1);
  const from = at(Math.max(0, i - 1));
  const to = at(i);
  const t = bezier([0.45, 0, 0.15, 1], Math.min(1, Math.max(0,
    (frame - (beats[i] ?? 0) + 6) / 34)));
  const k = i === 0 ? 1 : t;
  return [from[0] + (to[0] - from[0]) * k + 26 * Math.sin(frame / 41),
    from[1] + (to[1] - from[1]) * k + 22 * Math.cos(frame / 53)];
}

const light = (key: string, xy: number[], r: number, colour: string,
  a: number): StudioNode => box(key, (xy[0] ?? 0) - r, (xy[1] ?? 0) - r,
  2 * r, 2 * r, { background: `radial-gradient(circle, ${alpha(colour, a)} `
    + `0%, ${alpha(colour, a * 0.45)} 38%, ${alpha(colour, 0)} 70%)` });

/** A value that changes beat by beat, eased across each travel. */
function along(frame: number, beats: number[], values: number[]): number {
  return beats.reduce((v, at, i) => (i ? v + ((values[i] ?? 0)
    - (values[i - 1] ?? 0)) * glide(Math.min(1, Math.max(0,
    (frame - at + TRAVEL / 2) / TRAVEL))) : v), values[0] ?? 0);
}

function scene(pr: Props, ctx: Ctx, beats: number[]): StudioNode[] {
  if (!pr.source) return [];
  const f = ctx.frame;
  const { width: w, height: h } = ctx.canvas;
  const si = need(ctx, pr.source);
  const fit = coverFit(si.width, si.height, w, h, 0.5, 0.5);
  // the film opens on the place itself, then the focus moves off it
  const sharp = Math.max(along(f, beats, framesOf(pr.sharp)),
    1 - glide(Math.min(1, f / 40)));
  const pan = along(f, beats, framesOf(pr.stations));
  const zoom = 1.16 + 0.12 * (f / Math.max(1, ctx.length))
    + 0.02 * Math.sin(f / 23) - 0.06 * sharp;
  // blurred small and scaled up: the same soft picture at a fraction of
  // the work of blurring every pixel of every frame
  const down = sharp > 0.9 ? 1 : 4;
  const blur = 14 * (1 - sharp) / down;
  return [{ key: 'plate', tag: 'img', src: sourceUrl(si, ctx, f),
    style: { position: 'absolute',
      left: fit.left + (fit.width - fit.width / down) / 2,
      top: fit.top + (fit.height - fit.height / down) / 2,
      width: fit.width / down, height: fit.height / down,
      filter: `blur(${blur}px) brightness(${0.34 + 0.3 * sharp})`,
      transform: `translate(${34 * Math.sin(f / 47) - 90 * pan}px, ${
        14 * Math.cos(f / 39)}px) scale(${zoom * down})` } }];
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const f = ctx.frame;
  const { width: w, height: h } = ctx.canvas;
  const beats = framesOf(pr.beats);
  const warm = Math.min(1, Math.max(0, (f - pr.turn) / 24));
  return [box('ground', 0, 0, w, h, { background: pr.ground,
    overflow: 'hidden' }, [...scene(pr, ctx, beats),
    light('cool', spot(f, beats, 3), 760, mix(pr.ink, pr.ground, 0.45),
      0.2),
    light('warm', spot(f, beats, 0), 640, pr.accent, 0.09 + 0.14 * warm),
    box('grid', -96, -96 + ((f * 0.55) % 96), w + 192, h + 192, {
      backgroundImage: `radial-gradient(${alpha(pr.ink, 0.11)} 2.2px, `
        + 'transparent 2.6px)', backgroundSize: '48px 48px' }),
    box('veil', 0, 0, w, h, { background: 'radial-gradient(ellipse at '
      + `50% 42%, transparent 40%, ${alpha(pr.ground, 0.85)} 100%)` })])];
}

export const storyBackdrop = defineComponent<Props>({
  meta: {
    id: 'story-backdrop', family: 'story',
    purpose: 'The moving ground a story film\'s beats stand on: a drifting '
      + 'grid and two soft lights that travel at each beat.',
    notFor: 'A plate behind a photograph.',
    languages: ['en', 'ar'],
    example: { from: 0, to: 89, props: { beats: '0,45', turn: 45 } },
  },
  props: [
    p.str('beats', 'The first frame of each beat, by commas.'),
    p.int('turn', 'The frame the story turns.',
      { def: 0, min: 0, max: 3000 }),
    p.source('source', 'The picture the film stands in.', { optional: true }),
    p.str('stations', 'Where the camera stands at each beat, by commas.',
      { optional: true }),
    p.str('sharp', '1 where the beat is the scene itself, by commas.',
      { optional: true }),
    ...LOOK_PROPS,
  ],
  render,
});
