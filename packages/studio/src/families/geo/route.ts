// A route drawn between two UAE cities on a flat map: the line is
// drawn by its own length, so the stroke shown is exactly the route
// travelled, with a dot at its head and both city names.
import { defineComponent } from '../../component';
import { ease, progress, type EaseName } from '../../easing';
import type { Ctx, StudioNode } from '../../node';
import { p } from '../../props';
import type { Lang } from '../../props';
import { safeHeight, safeWidth } from '../../textkit';
import { lengthOf, parsePath, pointAt } from '../graphics/pathkit';
import { layer, strokeNodes } from '../graphics/strokekit';
import {
  bowed, boxFault, CITY_IDS, cityOf, fitMercator, labelBelow, labelNodes,
  labelWidth, type Xy,
} from './project';

export interface Props {
  from: string; to: string; lang: Lang;
  x: number; y: number; w: number; h: number;
  color: string; width: number; bow: number;
  delay: number; duration: number; ease: EaseName;
}

function rawRoute(pr: Props, ctx: Ctx, dx: number): string {
  const [a, b] = [cityOf(pr.from), cityOf(pr.to)];
  const box = { x: ctx.safe.left + safeWidth(ctx) * pr.x,
    y: ctx.safe.top + safeHeight(ctx) * pr.y,
    w: safeWidth(ctx) * pr.w, h: safeHeight(ctx) * pr.h };
  const at = fitMercator([a, b], box);
  const slide = (p: Xy): Xy => [p[0] + dx, p[1]];
  return bowed(slide(at(a)), slide(at(b)), pr.bow);
}

/** How far to slide the route sideways so the two names, not the two
 * points, sit centred on the box: the names differ in width. */
function nudge(pr: Props, ctx: Ctx): number {
  const [a, b] = [cityOf(pr.from), cityOf(pr.to)];
  const cmds = parsePath(rawRoute(pr, ctx, 0));
  const [pa, pb] = [pointAt(cmds, 0), pointAt(cmds, lengthOf(cmds))];
  const px = 44 * ctx.canvas.width / 1080;
  const half = (c: typeof a) => labelWidth(c, pr.lang, px, ctx) / 2;
  const x0 = Math.min(pa[0] - half(a), pb[0] - half(b));
  const x1 = Math.max(pa[0] + half(a), pb[0] + half(b));
  const mid = ctx.safe.left + safeWidth(ctx) * (pr.x + pr.w / 2);
  return mid - (x0 + x1) / 2;
}

/** The route's path text for a frame size and box, canvas px. */
export const routeOf = (pr: Props, ctx: Ctx): string =>
  rawRoute(pr, ctx, nudge(pr, ctx));

const dot = (key: string, at: Xy, r: number, fill: string): StudioNode =>
  ({ key, tag: 'circle', attrs: { cx: at[0], cy: at[1], r, fill } });

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const cmds = parsePath(routeOf(pr, ctx));
  const len = lengthOf(cmds);
  const t = ease(pr.ease, progress(ctx.frame, pr.delay, pr.duration));
  const k = ctx.canvas.width / 1080;
  const look = { width: pr.width * k, color: pr.color, cap: 'round' as const };
  const [a, b] = [pointAt(cmds, 0), pointAt(cmds, len)];
  const head = pointAt(cmds, len * t);
  const art = [...strokeNodes('route', cmds, 0, t, look),
    dot('from', a, 9 * k, pr.color), dot('to', b, 9 * k, pr.color),
    dot('head', head, 14 * k, '#ffffff')];
  return [layer('art', ctx.canvas.width, ctx.canvas.height, art, true),
    ...labelNodes('from', cityOf(pr.from), pr.lang, a, 44 * k, ctx,
      '#ffffff', labelBelow(a, [pointAt(cmds, 60 * k)])),
    ...labelNodes('to', cityOf(pr.to), pr.lang, b, 44 * k, ctx,
      '#ffffff', labelBelow(b, [pointAt(cmds, len - 60 * k)]))];
}

export const geoRoute = defineComponent<Props>({
  meta: {
    id: 'geo-route',
    family: 'geo',
    purpose: 'A route drawn from one UAE city to another on a flat '
      + 'map, with a dot at its head and both city names in English or '
      + 'Arabic.',
    notFor: 'Places outside the UAE; turn-by-turn directions; a map '
      + 'with roads or coastline (the cities are the whole map).',
    languages: ['en', 'ar'],
    example: {
      from: 0, to: 89,
      props: { from: 'dubai', to: 'abu-dhabi', lang: 'en', duration: 60 },
    },
  },
  props: [
    p.oneOf('from', 'City the route starts in.', CITY_IDS, 'dubai'),
    p.oneOf('to', 'City the route ends in.', CITY_IDS, 'abu-dhabi'),
    p.oneOf('lang', 'Language of the two city names.', ['en', 'ar'], 'en'),
    p.num('x', 'Map left in the safe zone, 0 to 1.',
      { def: 0.05, min: 0, max: 1 }),
    p.num('y', 'Map top in the safe zone, 0 to 1.',
      { def: 0.2, min: 0, max: 1 }),
    p.num('w', 'Map width, share of the safe width.',
      { def: 0.9, min: 0.05, max: 1 }),
    p.num('h', 'Map height, share of the safe height.',
      { def: 0.6, min: 0.05, max: 1 }),
    p.color('color', 'Colour of the route.', { def: '#f2b84b' }),
    p.num('width', 'Route width in px at 1080 wide.',
      { def: 10, min: 1, max: 40 }),
    p.num('bow', 'How far the route bends sideways, share of its '
      + 'length (0 is straight).', { def: 0.18, min: -0.6, max: 0.6 }),
    p.int('delay', 'Frames before the route starts.',
      { def: 6, min: 0, max: 300 }),
    p.int('duration', 'Frames the route takes to draw.',
      { def: 60, min: 2, max: 300 }),
    p.ease('ease', 'Curve of the drawing.', 'standard'),
  ],
  render,
  check: (pr, env) => {
    const out: string[] = [];
    if (pr.from === pr.to) {
      out.push('property "to": the route needs two different cities');
    }
    out.push(...boxFault(pr));
    if (pr.delay + pr.duration > env.clipFrames) {
      out.push(`property "duration": the route ends at frame ${
        pr.delay + pr.duration}, but the clip is ${env.clipFrames}`);
    }
    return out;
  },
});
