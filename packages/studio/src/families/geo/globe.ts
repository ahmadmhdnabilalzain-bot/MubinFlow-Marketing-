// A globe seen from above the UAE with arcs between its cities. The
// arcs are great circles lifted into a curve and drawn by their own
// length; each ends exactly on its city's dot, in every frame, while
// the globe turns slowly under the camera.
import { defineComponent } from '../../component';
import { ease, progress, type EaseName } from '../../easing';
import type { Ctx, StudioNode } from '../../node';
import { p } from '../../props';
import type { Lang } from '../../props';
import { safeHeight, safeWidth } from '../../textkit';
import { lengthOf, parsePath } from '../graphics/pathkit';
import { layer, strokeNodes } from '../graphics/strokekit';
import {
  arcPoints, boxFault, CITY_IDS, cityOf, labelBelow, labelNode,
  labelWidth, ortho, polyline,
  type City, type Frame, type View, type Xy,
} from './project';

export interface Props {
  arcs: string; lang: Lang; labels: boolean;
  x: number; y: number; w: number; h: number;
  color: string; width: number; lift: number; zoom: number;
  tilt: number; spin: number; graticule: number;
  delay: number; duration: number; stagger: number; ease: EaseName;
}

/** The pairs of city ids an `arcs` text names ("a>b, c>d"). */
export function pairsOf(text: string): [City, City][] {
  return text.split(',').map((s) => s.trim()).filter(Boolean).map((s) => {
    const ends = s.split('>').map((q) => q.trim());
    if (ends.length !== 2) {
      throw new Error(`"${s}" is not one arc; write "from>to"`);
    }
    return [cityOf(ends[0] as string), cityOf(ends[1] as string)] as
      [City, City];
  });
}

const mean = (xs: number[]): number =>
  xs.reduce((s, v) => s + v, 0) / Math.max(1, xs.length);

/** The view of a frame: the arcs' cities fill the box, the globe tilted
 * and turned `spin` degrees across the clip. */
export function viewOf(pr: Props, ctx: Ctx, box: Frame): View {
  const cs = pairsOf(pr.arcs).flat();
  const [lat, lon] = [mean(cs.map((c) => c.lat)), mean(cs.map((c) => c.lon))];
  const turn = progress(ctx.frame, 0, Math.max(1, ctx.length - 1)) - 0.5;
  const base: View = { lat: lat - pr.tilt, lon: lon + pr.spin * turn,
    k: 1, cx: 0, cy: 0 };
  const pts = cs.map((c) => ortho(base, c.lat, c.lon).p);
  const [xs, ys] = [pts.map((q) => q[0]), pts.map((q) => q[1])];
  const span = Math.max(Math.max(...xs) - Math.min(...xs),
    Math.max(...ys) - Math.min(...ys), 1e-6);
  const k = ((Math.min(box.w, box.h) * 0.62) / span) * pr.zoom;
  const mid = ortho(base, lat, lon).p;
  return { ...base, k, cx: box.x + box.w / 2 - mid[0] * k,
    cy: box.y + box.h / 2 - mid[1] * k };
}

export function boxOf(pr: Props, ctx: Ctx): Frame {
  return { x: ctx.safe.left + safeWidth(ctx) * pr.x,
    y: ctx.safe.top + safeHeight(ctx) * pr.y,
    w: safeWidth(ctx) * pr.w, h: safeHeight(ctx) * pr.h };
}

/** Where a city's dot is, in this frame. */
export const dotAt = (v: View, c: City): Xy => ortho(v, c.lat, c.lon).p;

function grid(v: View, step: number): string {
  const out: string[] = [];
  const at = (la: number, lo: number) => ortho(v, la, lo).p;
  for (let lo = Math.ceil(48 / step) * step; lo <= 62; lo += step) {
    out.push(polyline(Array.from({ length: 19 }, (_, i) =>
      at(19 + i * 0.5, lo))));
  }
  for (let la = Math.ceil(19 / step) * step; la <= 29; la += step) {
    out.push(polyline(Array.from({ length: 25 }, (_, i) =>
      at(la, 48 + i * 0.5))));
  }
  return out.join(' ');
}

function arcNodes(pr: Props, v: View, ctx: Ctx, k: number): StudioNode[] {
  return pairsOf(pr.arcs).flatMap(([a, b], i) => {
    const pts = arcPoints(a, b, v, pr.lift, 64);
    const cmds = parsePath(polyline(pts));
    const t = ease(pr.ease, progress(ctx.frame,
      pr.delay + i * pr.stagger, pr.duration));
    return strokeNodes(`arc-${i}`, cmds, 0, t, { width: pr.width * k,
      color: pr.color, cap: 'round' });
  });
}

/** How far to slide the globe sideways so the names, not the points,
 * sit centred on the box: the names differ in width. */
function slide(
  pr: Props, ctx: Ctx, v: View, cities: City[], px: number,
  box: { x: number; w: number },
): number {
  if (!pr.labels || cities.length === 0) return 0;
  const edges = cities.map((c) => {
    const half = labelWidth(c, pr.lang, px, ctx) / 2;
    const x = dotAt(v, c)[0];
    return [x - half, x + half];
  });
  const x0 = Math.min(...edges.map((e) => e[0]!));
  const x1 = Math.max(...edges.map((e) => e[1]!));
  return box.x + box.w / 2 - (x0 + x1) / 2;
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const box = boxOf(pr, ctx);
  const k = ctx.canvas.width / 1080;
  const cities = [...new Set(pairsOf(pr.arcs).flat())];
  const v0 = viewOf(pr, ctx, box);
  const v = { ...v0, cx: v0.cx + slide(pr, ctx, v0, cities, 40 * k, box) };
  const dots = cities.map((c) => ({ key: `d-${c.id}`, tag: 'circle' as const,
    attrs: { cx: dotAt(v, c)[0], cy: dotAt(v, c)[1], r: 9 * k,
      fill: '#ffffff' } }));
  const clip: StudioNode = { key: 'clip', tag: 'clipPath',
    attrs: { id: `${ctx.clipId}-geo` }, children: [{ key: 'clip-r',
      tag: 'rect', attrs: { x: box.x, y: box.y, width: box.w,
        height: box.h } }] };
  const world: StudioNode = { key: 'world', tag: 'g',
    attrs: { 'clip-path': `url(#${ctx.clipId}-geo)` }, children: [
      { key: 'sphere', tag: 'circle', attrs: { cx: v.cx, cy: v.cy, r: v.k,
        fill: 'rgba(255,255,255,0.05)', stroke: 'rgba(255,255,255,0.35)',
        'stroke-width': 2 * k } },
      { key: 'grid', tag: 'path', attrs: { d: grid(v, pr.graticule),
        fill: 'none', stroke: 'rgba(255,255,255,0.22)',
        'stroke-width': 1.5 * k } },
      ...arcNodes(pr, v, ctx, k), ...dots] };
  const pairs = pairsOf(pr.arcs);
  const names = pr.labels ? cities.map((c) => {
    const at = dotAt(v, c);
    const toward = pairs.flatMap(([a, b]) => {
      if (a !== c && b !== c) return [];
      const pts = arcPoints(a, b, v, pr.lift, 64);
      return [a === c ? pts[6]! : pts[pts.length - 7]!];
    });
    return labelNode(`l-${c.id}`, c, pr.lang, at, 40 * k, ctx,
      '#ffffff', labelBelow(at, toward));
  }) : [];
  return [layer('art', ctx.canvas.width, ctx.canvas.height,
    [{ key: 'defs', tag: 'defs', children: [clip] }, world], true), ...names];
}

export const geoGlobe = defineComponent<Props>({
  meta: {
    id: 'geo-globe',
    family: 'geo',
    purpose: 'A globe over the UAE with arcs drawn between its cities, '
      + 'each arc ending on its city, the globe turning slowly.',
    notFor: 'Arcs to places outside the UAE; flight tracking; a '
      + 'political map with borders (only city points are drawn).',
    languages: ['en', 'ar'],
    example: {
      from: 0, to: 89,
      props: { arcs: 'dubai>abu-dhabi, dubai>ras-al-khaimah, '
        + 'dubai>fujairah', lang: 'en' },
    },
  },
  props: [
    p.str('arcs', 'City pairs, "from>to" separated by commas, from: '
      + CITY_IDS.join(', ') + '.', { def: 'dubai>abu-dhabi, '
      + 'dubai>ras-al-khaimah, dubai>fujairah' }),
    p.oneOf('lang', 'Language of the city names.', ['en', 'ar'], 'en'),
    p.bool('labels', 'Write the city names.', { def: true }),
    p.num('x', 'Box left in the safe zone, 0 to 1.',
      { def: 0.05, min: 0, max: 1 }),
    p.num('y', 'Box top in the safe zone, 0 to 1.',
      { def: 0.15, min: 0, max: 1 }),
    p.num('w', 'Box width, share of the safe width.',
      { def: 0.9, min: 0.05, max: 1 }),
    p.num('h', 'Box height, share of the safe height.',
      { def: 0.7, min: 0.05, max: 1 }),
    p.color('color', 'Colour of the arcs.', { def: '#f2b84b' }),
    p.num('width', 'Arc width in px at 1080 wide.',
      { def: 7, min: 1, max: 30 }),
    p.num('lift', 'How high an arc rises, as a share of its length.',
      { def: 0.8, min: 0, max: 3 }),
    p.num('zoom', 'Size against the fit of the arcs (1 fills the box; '
      + 'under 0.1 shows the globe\'s edge).',
    { def: 1, min: 0.02, max: 3 }),
    p.num('tilt', 'Degrees the camera looks from the south of the '
      + 'cities, so a lifted arc rises on screen.',
    { def: 14, min: 0, max: 60 }),
    p.num('spin', 'Degrees the globe turns across the clip.',
      { def: 4, min: 0, max: 40 }),
    p.num('graticule', 'Grid spacing in degrees.',
      { def: 1, min: 0.5, max: 5 }),
    p.int('delay', 'Frames before the first arc starts.',
      { def: 6, min: 0, max: 300 }),
    p.int('duration', 'Frames each arc takes to draw.',
      { def: 45, min: 2, max: 300 }),
    p.int('stagger', 'Frames between one arc starting and the next.',
      { def: 12, min: 0, max: 100 }),
    p.ease('ease', 'Curve of the drawing.', 'standard'),
  ],
  render,
  check: (pr, env) => {
    const out: string[] = [];
    try {
      const pairs = pairsOf(pr.arcs);
      if (pairs.length === 0) out.push('property "arcs": '
        + 'name at least one pair, such as "dubai>abu-dhabi"');
      if (pairs.some(([a, b]) => a.id === b.id)) out.push('property '
        + '"arcs": each arc needs two different cities');
    } catch (e) { out.push(`property "arcs": ${(e as Error).message}`); }
    out.push(...boxFault(pr));
    const n = out.length === 0 ? pairsOf(pr.arcs).length : 1;
    const end = pr.delay + pr.duration + (n - 1) * pr.stagger;
    if (end > env.clipFrames) {
      out.push(`property "duration": the last arc ends at frame ${end}, `
        + `but the clip is ${env.clipFrames}`);
    }
    return out;
  },
});
