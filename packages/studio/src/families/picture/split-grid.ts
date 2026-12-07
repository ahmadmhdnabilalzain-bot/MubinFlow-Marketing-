import { defineComponent } from '../../component';
import { ease, lerp, progress, stagger } from '../../core';
import type { Ctx, StudioNode } from '../../node';
import { p } from '../../props';
import { coverFit, need, sourceUrl } from '../../picturekit';
import {
  TILE_COUNTS, gridBoxes, mixBox, type Box,
} from './grid-layout';

interface Props {
  sources: string;
  reveal: 'mask' | 'slide' | 'scale';
  reading: 'ltr' | 'rtl';
  gutter: number;
  margin: number;
  radius: number;
  tileFrames: number;
  stagger: number;
  expand: number;
  expandAt: number;
  expandFrames: number;
  background: string;
}

/** Source ids in tile order, from the comma-separated property. */
export const idsOf = (pr: Pick<Props, 'sources'>): string[] =>
  pr.sources.split(',').map((v) => v.trim()).filter((v) => v.length > 0);

const px = (n: number): string => `${n.toFixed(2)}px`;

/** The reveal of one tile at eased progress t: box style and inner scale. */
function revealOf(pr: Props, t: number, b: Box): {
  box: Record<string, string | number>; scale: number;
} {
  const rtl = pr.reading === 'rtl';
  if (pr.reveal === 'mask') {
    const cut = (1 - t) * 100;
    const clip = rtl ? `inset(0 0 0 ${cut}% round ${pr.radius}px)`
      : `inset(0 ${cut}% 0 0 round ${pr.radius}px)`;
    return { box: { clipPath: clip }, scale: lerp(1.08, 1, t) };
  }
  if (pr.reveal === 'slide') {
    return { box: { opacity: Math.min(1, t * 2),
      transform: `translateY(${px((1 - t) * b.h * 0.12)})` }, scale: 1 };
  }
  return { box: { opacity: Math.min(1, t * 1.5) }, scale: lerp(1.04, 1, t) };
}

function tile(
  pr: Props, ctx: Ctx, i: number, id: string, rest: Box, t: number,
  grow: number, full: Box, away: number,
): StudioNode {
  const si = need(ctx, id);
  const b = mixBox(rest, full, grow);
  const dim = 1 - 0.65 * away;
  const r = revealOf(pr, t, b);
  const radius = lerp(pr.radius, 0, grow);
  const fit = coverFit(si.width, si.height, b.w, b.h);
  const img: StudioNode = { key: `img${i}`, tag: 'img',
    src: sourceUrl(si, ctx, ctx.frame),
    style: { position: 'absolute', left: fit.left, top: fit.top,
      width: fit.width, height: fit.height, transform: `scale(${r.scale})` } };
  return { key: `tile${i}`, tag: 'div', children: [img],
    style: { position: 'absolute', left: b.x, top: b.y, width: b.w,
      height: b.h, overflow: 'hidden', borderRadius: radius, ...r.box,
      ...(away > 0 ? { opacity: dim * Number(r.box.opacity ?? 1) } : {}) } };
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const { width, height } = ctx.canvas;
  const ids = idsOf(pr);
  const boxes = gridBoxes({ count: ids.length, width, height,
    gutter: pr.gutter, margin: pr.margin, rtl: pr.reading === 'rtl' });
  const st = stagger({ count: ids.length, each: pr.stagger });
  const full: Box = { x: 0, y: 0, w: width, h: height };
  const grow = ease('emphasised',
    progress(ctx.frame, pr.expandAt, pr.expandFrames));
  const tiles = ids.map((id, i) => {
    const away = pr.expand > 0 && pr.expand !== i + 1 ? grow : 0;
    const t = ease('emphasised', progress(
      ctx.frame - (st.starts[i] ?? 0), 0, pr.tileFrames));
    const g = pr.expand === i + 1 ? grow : 0;
    const box = boxes[i] as Box;
    return { i, node: tile(pr, ctx, i, id, box, t, g, full, away),
      top: pr.expand === i + 1 };
  });
  tiles.sort((a, b) => Number(a.top) - Number(b.top));
  const back: StudioNode = { key: 'back', tag: 'div', style: {
    position: 'absolute', left: 0, top: 0, width, height,
    background: pr.background } };
  return [{ key: 'grid', tag: 'div', style: { position: 'absolute', left: 0,
    top: 0, width, height }, children: [back, ...tiles.map((x) => x.node)] }];
}

export const splitGrid = defineComponent<Props>({
  meta: {
    id: 'split-grid',
    family: 'picture',
    purpose: 'Two, three, four or six pictures in a grid that fills the '
      + 'frame, revealed tile by tile in reading order; one tile can '
      + 'then expand to the full frame. For ranges, before and after, '
      + 'and walls of customer pictures.',
    notFor: 'More than six tiles (nothing is read); five tiles; tiles '
      + 'that need different gutters; text over the tiles.',
    languages: ['en', 'ar'],
    example: {
      from: 0, to: 119,
      props: { sources: 'scene,scene,scene,scene', reveal: 'mask',
        stagger: 3, expand: 1, expandAt: 80 },
    },
  },
  props: [
    p.str('sources', 'Ids of the photographs, images or footage, in '
      + 'tile order, separated by commas: 2, 3, 4 or 6 of them. Each id '
      + 'must be a source of the composition.'),
    p.oneOf('reveal', 'mask: each tile opens from the reading-start side; '
      + 'slide: rises into place; scale: settles from 104 per cent.',
    ['mask', 'slide', 'scale'], 'mask'),
    p.oneOf('reading', 'Reading direction: mirrors the grid and the '
      + 'order, so the first tile is at the reading start.',
    ['ltr', 'rtl'], 'ltr'),
    p.num('gutter', 'Pixels between tiles (the same everywhere).',
      { def: 16, min: 8, max: 24 }),
    p.num('margin', 'Pixels between the grid and the frame edge.',
      { def: 16, min: 0, max: 80 }),
    p.num('radius', 'Corner radius in pixels.', { def: 24, min: 0, max: 40 }),
    p.int('tileFrames', 'Frames each tile takes to arrive.',
      { def: 12, min: 6, max: 30 }),
    p.num('stagger', 'Frames between one tile and the next.',
      { def: 3, min: 2, max: 4 }),
    p.int('expand', 'Number of the tile that grows to full frame; 0 for '
      + 'none.', { def: 0, min: 0, max: 6 }),
    p.int('expandAt', 'Frame the expansion starts.',
      { def: 60, min: 0, max: 600 }),
    p.int('expandFrames', 'Frames the expansion takes.',
      { def: 15, min: 6, max: 45 }),
    p.color('background', 'Colour of the gutters.', { def: '#101010' }),
  ],
  render,
  check: (pr, env) => {
    const n = idsOf(pr as Props).length;
    const out: string[] = [];
    if (!TILE_COUNTS.includes(n)) {
      out.push(`${n} tiles is not a layout: use 2, 3, 4 or 6 ids in `
        + 'sources, separated by commas.');
    }
    const q = pr as Props;
    if (q.expand > n) out.push(`expand names tile ${q.expand} of ${n}.`);
    if (q.expand > 0 && q.expandAt + q.expandFrames > env.clipFrames) {
      out.push('the expansion ends after the clip does: lower expandAt.');
    }
    return out;
  },
});
