// Place data and map maths for the geo family: the UAE cities, a
// local Mercator fit for a route, an orthographic globe, great-circle
// arcs and the label of a city. Pure functions; no clock, no random.
import type { Ctx, StudioNode } from '../../node';
import type { Lang } from '../../props';
import { cssFamily, dirOf, pickFont, textStyle } from '../../textkit';
import raw from './data/uae.json';

export interface City { id: string; en: string; ar: string;
  lat: number; lon: number }
export interface Place { source: string[]; licence: string; country: string;
  bounds: { lat: [number, number]; lon: [number, number] };
  cities: City[] }

export const PLACES = raw as Place;
export const CITY_IDS: readonly string[] = PLACES.cities.map((c) => c.id);

export function cityOf(id: string): City {
  const c = PLACES.cities.find((q) => q.id === id);
  if (!c) throw new Error(`"${id}" is not a city in the data (${
    CITY_IDS.join(', ')})`);
  return c;
}

const RAD = Math.PI / 180;
export type Xy = readonly [number, number];

/** Web-Mercator style y for a latitude, in radians of lon. */
const merc = (lat: number): number =>
  Math.log(Math.tan(Math.PI / 4 + (lat * RAD) / 2));

export interface Frame { x: number; y: number; w: number; h: number }

/** A Mercator fit of some cities into a box, margin kept all round. */
export function fitMercator(
  cities: readonly City[], box: Frame, margin = 0.18,
): (c: City) => Xy {
  const xs = cities.map((c) => c.lon * RAD);
  const ys = cities.map((c) => merc(c.lat));
  const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
  const [y0, y1] = [Math.min(...ys), Math.max(...ys)];
  const room = 1 - 2 * margin;
  const k = Math.min((box.w * room) / Math.max(x1 - x0, 1e-6),
    (box.h * room) / Math.max(y1 - y0, 1e-6));
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  return (c) => [cx + (c.lon * RAD - (x0 + x1) / 2) * k,
    cy - (merc(c.lat) - (y0 + y1) / 2) * k];
}

/** A curved route between two points: a quadratic bowed sideways. */
export function bowed(a: Xy, b: Xy, bow: number): string {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const q: Xy = [mx - dy * bow, my + dx * bow];
  return `M${a[0]} ${a[1]} Q${q[0]} ${q[1]} ${b[0]} ${b[1]}`;
}

export interface View { lon: number; lat: number; k: number;
  cx: number; cy: number }

type V3 = [number, number, number];
const unit = (lat: number, lon: number): V3 =>
  [Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD),
    Math.cos(lat * RAD) * Math.cos(lon * RAD)];

/** Orthographic screen point of a lat, lon, lifted `r` above ground
 * (1 is the ground); z is how far toward the viewer (> 0 is seen). */
export function ortho(
  v: View, lat: number, lon: number, r = 1,
): { p: Xy; z: number } {
  const [x, y, z] = unit(lat, lon - v.lon);
  const s = Math.sin(v.lat * RAD);
  const c = Math.cos(v.lat * RAD);
  const sy = y * c - z * s;
  const sz = y * s + z * c;
  return { p: [v.cx + x * r * v.k, v.cy - sy * r * v.k], z: sz };
}

/** Points of the great circle between two cities, lifted into an
 * arc `lift` times its length high; the ends stay on the ground. */
export function arcPoints(
  a: City, b: City, view: View, lift: number, n: number,
): Xy[] {
  const u = unit(a.lat, a.lon);
  const w = unit(b.lat, b.lon);
  const dot = Math.min(1, u[0] * w[0] + u[1] * w[1] + u[2] * w[2]);
  const ang = Math.acos(dot);
  const out: Xy[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const m = slerp(u, w, ang, t);
    const lat = Math.asin(m[1]) / RAD;
    const lon = Math.atan2(m[0], m[2]) / RAD;
    out.push(ortho(view, lat, lon, 1 + lift * ang * Math.sin(Math.PI * t)).p);
  }
  return out;
}

function slerp(u: V3, w: V3, ang: number, t: number): V3 {
  if (ang < 1e-9) return u;
  const s = Math.sin(ang);
  const f = Math.sin((1 - t) * ang) / s;
  const g = Math.sin(t * ang) / s;
  return [f * u[0] + g * w[0], f * u[1] + g * w[1], f * u[2] + g * w[2]];
}

export const polyline = (pts: readonly Xy[]): string =>
  pts.map((p, i) => `${i ? 'L' : 'M'}${Math.round(p[0] * 100) / 100} `
    + `${Math.round(p[1] * 100) / 100}`).join(' ');

/** Width of a city's label at this size. */
export function labelWidth(
  city: City, lang: Lang, px: number, ctx: Ctx,
): number {
  const font = pickFont(ctx.fonts, lang, 700);
  return ctx.measure(city[lang], cssFamily(font), 700, px * font.scale);
}

/** True when a label belongs under its point: the paths that leave the
 * point (toward `toward`) climb, so the name stays off them. */
export const labelBelow = (at: Xy, toward: Xy[]): boolean =>
  toward.length > 0
  && toward.reduce((s, p) => s + p[1], 0) / toward.length < at[1];

/** A city name as a label beside a point (above it, or below when
 * `below`): the right language, right to left for Arabic, kept inside
 * the safe zone sideways. */
export function labelNode(
  key: string, city: City, lang: Lang, at: Xy, px: number, ctx: Ctx,
  color = '#ffffff', below = false,
): StudioNode {
  const font = pickFont(ctx.fonts, lang, 700);
  const size = px * font.scale;
  const text = city[lang];
  const wide = ctx.measure(text, cssFamily(font), 700, size);
  const lo = ctx.safe.left + wide / 2;
  const hi = ctx.canvas.width - ctx.safe.right - wide / 2;
  const x = Math.min(hi, Math.max(lo, at[0]));
  return { key, tag: 'span', text, lang, dir: dirOf(lang), ink: true,
    style: { ...textStyle(ctx, lang, px, { color }), position: 'absolute',
      left: x, top: below ? at[1] + px * 0.6 : at[1] - px * 1.9,
      transform: 'translateX(-50%)' } };
}

/** The solid ground of a label: a dark rounded plate under the name,
 * so the white letters reach the 4.5 to 1 floor over any plate or map
 * (the ground is the label's own, never the picture's). */
export const LABEL_GROUND = '#101114';

/** A city name on its own ground: the plate, then the label over it. */
export function labelNodes(
  key: string, city: City, lang: Lang, at: Xy, px: number, ctx: Ctx,
  color = '#ffffff', below = false,
): StudioNode[] {
  const label = labelNode(`l-${key}`, city, lang, at, px, ctx, color,
    below);
  const font = pickFont(ctx.fonts, lang, 700);
  const size = px * font.scale;
  const wide = ctx.measure(city[lang], cssFamily(font), 700, size);
  const lh = lang === 'ar' ? 1.3 : 1.08;
  const padX = px * 0.45;
  const padY = px * 0.22;
  const left = Number(label.style?.left);
  return [{ key: `g-${key}`, tag: 'div', style: {
    position: 'absolute', left: left - wide / 2 - padX,
    top: Number(label.style?.top) - padY, width: wide + 2 * padX,
    height: size * lh + 2 * padY, background: LABEL_GROUND,
    borderRadius: Math.round(px * 0.3) } }, label];
}

/** Refusals for a box that runs past the safe zone. */
export const boxFault = (
  pr: { x: number; y: number; w: number; h: number },
): string[] => pr.x + pr.w > 1 || pr.y + pr.h > 1 ? [
  'property "w": the box runs past the safe zone; keep x + w and '
  + 'y + h within 1'] : [];
