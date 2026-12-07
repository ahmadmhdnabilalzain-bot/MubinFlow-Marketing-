import { defineComponent } from '../../component';
import { ease, lerp, progress, type EaseName } from '../../easing';
import type { Ctx, StudioNode } from '../../node';
import { p } from '../../props';
import { safeHeight, safeWidth } from '../../textkit';
import {
  drawnRange, ellipse, line, mapCmds, parsePath, roundBox, type Box, type Cmd,
} from './pathkit';
import { layer, strokeNodes } from './strokekit';

interface Props {
  shape: 'underline' | 'swash' | 'circle' | 'box' | 'path';
  taper: number;
  path?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  width: number;
  cap: 'round' | 'butt';
  color: string;
  colorTo?: string;
  mode: 'draw' | 'travel';
  segment: number;
  delay: number;
  duration: number;
  ease: EaseName;
  copies: number;
  copyDelay: number;
  copyDx: number;
  copyDy: number;
  copyFade: number;
  direction: 'ltr' | 'rtl';
  exitFrames: number;
}

/** The box of the shape, canvas px, from fractions of the safe zone. */
export function boxOf(pr: Props, ctx: Ctx): Box {
  return { x: ctx.safe.left + safeWidth(ctx) * pr.x,
    y: ctx.safe.top + safeHeight(ctx) * pr.y,
    w: safeWidth(ctx) * pr.w, h: safeHeight(ctx) * pr.h };
}

/** Path of a custom drawing, fitted into the box with its shape kept. */
function fitted(d: string, b: Box): Cmd[] {
  const raw = parsePath(d);
  const xs = raw.flatMap((m) => m.v.filter((_, i) => i % 2 === 0));
  const ys = raw.flatMap((m) => m.v.filter((_, i) => i % 2 === 1));
  const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
  const [y0, y1] = [Math.min(...ys), Math.max(...ys)];
  const k = Math.min(b.w / Math.max(x1 - x0, 1e-6),
    b.h / Math.max(y1 - y0, 1e-6));
  const ox = b.x + (b.w - (x1 - x0) * k) / 2;
  const oy = b.y + (b.h - (y1 - y0) * k) / 2;
  return mapCmds(raw, ([x, y]) => [ox + (x - x0) * k, oy + (y - y0) * k]);
}

export function shapeOf(pr: Props, b: Box): Cmd[] {
  const mid = b.y + b.h / 2;
  if (pr.shape === 'underline') {
    return line([b.x, mid], [b.x + b.w, mid]);
  }
  if (pr.shape === 'swash') {
    return [{ c: 'M', v: [b.x, mid + b.h * 0.2] },
      { c: 'C', v: [b.x + b.w * 0.3, mid + b.h * 0.9, b.x + b.w * 0.7,
        mid - b.h * 0.8, b.x + b.w, mid - b.h * 0.3] }];
  }
  if (pr.shape === 'circle') return ellipse(b);
  if (pr.shape === 'box') return roundBox(b, Math.min(b.w, b.h) * 0.12);
  return fitted(pr.path ?? 'M0 0 L1 0', b);
}

/** Mirrored across the box when the line reads right to left. */
function reading(cmds: Cmd[], b: Box, dir: 'ltr' | 'rtl'): Cmd[] {
  return dir === 'rtl'
    ? mapCmds(cmds, ([x, y]) => [b.x + b.w - (x - b.x), y]) : cmds;
}

export function range(
  pr: Props, frame: number, copy: number,
): [number, number] {
  const t = progress(frame, pr.delay + copy * pr.copyDelay, pr.duration);
  const e = pr.mode === 'draw' ? ease(pr.ease, t) : t;
  return drawnRange(pr.mode, e, pr.segment);
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const b = boxOf(pr, ctx);
  const k = ctx.canvas.width / 1080;
  const base = reading(shapeOf(pr, b), b, pr.direction);
  const left = ctx.length - 1 - ctx.frame;
  const out = pr.exitFrames > 0 ? Math.min(1, Math.max(0, left / pr.exitFrames))
    : 1;
  const nodes = Array.from({ length: pr.copies }, (_, i) => {
    const [a, z] = range(pr, ctx.frame, i);
    const cmds = mapCmds(base, ([x, y]) => [x + i * pr.copyDx * k,
      y + i * pr.copyDy * k]);
    const dir = pr.direction === 'rtl' ? -1 : 1;
    const gradient = pr.colorTo ? { id: `${ctx.clipId}-g${i}`,
      to: pr.colorTo,
      from: [dir > 0 ? b.x : b.x + b.w, b.y] as [number, number],
      end: [dir > 0 ? b.x + b.w : b.x, b.y + b.h] as [number, number] }
      : undefined;
    return strokeNodes(`s${i}`, cmds, a, z, { width: pr.width * k,
      color: pr.color, cap: pr.cap, gradient, taper: pr.taper,
      opacity: out * lerp(1, 1 - pr.copyFade, i / Math.max(1, pr.copies)) });
  }).flat();
  return [layer('art', ctx.canvas.width, ctx.canvas.height, nodes)];
}

export const strokeDraw = defineComponent<Props>({
  meta: {
    id: 'gfx-stroke',
    family: 'graphics',
    purpose: 'A line, outline or path drawn from nothing along its '
      + 'length, or a segment that travels along it, with echoes that '
      + 'follow at an offset. Arabic lines draw from the right.',
    notFor: 'A traced raster logo (the edges wobble); a fill with no '
      + 'stroke; a mark the brand guards (use the logo reveal).',
    languages: ['en', 'ar'],
    example: {
      from: 0, to: 59,
      props: { shape: 'swash', x: 0.12, y: 0.5, w: 0.76, h: 0.02,
        width: 18, taper: 0.3, color: '#f2b84b', colorTo: '#ff7a45',
        duration: 24 },
    },
  },
  props: [
    p.oneOf('shape', 'underline, swash (a gentle brush curve), circle '
      + '(an ellipse in the box), box (rounded) or path (your drawing).',
    ['underline', 'swash', 'circle', 'box', 'path'], 'underline'),
    p.num('taper', 'Share of the path at each end that narrows to a '
      + 'point (0 is an even stroke).', { def: 0, min: 0, max: 0.5 }),
    p.str('path', 'For shape path: absolute commands M L H V C Q Z, '
      + 'any units; fitted into the box.', { optional: true }),
    p.num('x', 'Box left in the safe zone, 0 to 1.',
      { def: 0.1, min: 0, max: 1 }),
    p.num('y', 'Box top in the safe zone, 0 to 1.',
      { def: 0.5, min: 0, max: 1 }),
    p.num('w', 'Box width, share of the safe width.',
      { def: 0.8, min: 0.01, max: 1 }),
    p.num('h', 'Box height, share of the safe height.',
      { def: 0.02, min: 0.001, max: 1 }),
    p.num('width', 'Stroke width in px at 1080 wide.',
      { def: 6, min: 2, max: 24 }),
    p.oneOf('cap', 'Stroke ends.', ['round', 'butt'], 'round'),
    p.color('color', 'Stroke colour.', { def: '#e8b04b' }),
    p.color('colorTo', 'End colour of a gradient along the stroke.',
      { optional: true }),
    p.oneOf('mode', 'draw grows the line; travel moves a segment of it.',
      ['draw', 'travel'], 'draw'),
    p.num('segment', 'Travel: length of the segment, share of the path.',
      { def: 0.25, min: 0.05, max: 0.9 }),
    p.int('delay', 'Frames before the first copy starts.',
      { def: 0, min: 0, max: 300 }),
    p.int('duration', 'Frames one copy takes (15 to 30 reads well).',
      { def: 24, min: 6, max: 120 }),
    p.ease('ease', 'Curve of the draw; travel is always linear.',
      'standard'),
    p.int('copies', 'Copies, each starting copyDelay frames later.',
      { def: 1, min: 1, max: 12 }),
    p.int('copyDelay', 'Frames between copies (2 to 4).',
      { def: 3, min: 0, max: 30 }),
    p.num('copyDx', 'Each copy is moved this many px across.',
      { def: 0, min: -80, max: 80 }),
    p.num('copyDy', 'Each copy is moved this many px down.',
      { def: 12, min: -80, max: 80 }),
    p.num('copyFade', 'Opacity lost by the last copy, 0 to 0.9.',
      { def: 0.5, min: 0, max: 0.9 }),
    p.oneOf('direction', 'rtl draws from the right (Arabic).',
      ['ltr', 'rtl'], 'ltr'),
    p.int('exitFrames', 'Frames of fade at the clip end.',
      { def: 0, min: 0, max: 60 }),
  ],
  render,
  check: (pr, env) => {
    const out: string[] = [];
    if (pr.shape === 'path') {
      try { parsePath(pr.path ?? ''); } catch (e) {
        out.push(`property "path": ${(e as Error).message}`);
      }
    }
    const end = pr.delay + (pr.copies - 1) * pr.copyDelay + pr.duration;
    if (end >= env.clipFrames) {
      out.push(`property "duration": the last copy ends at frame ${end}, `
        + `but the clip is ${env.clipFrames}`);
    }
    return out;
  },
});
