// Separate systems as separate windows hanging at different depths, the
// links between them broken; told to join, they turn flat, fly together
// and become one system, each now a row of it with its own access.
import { defineComponent } from '../../component';
import type { Ctx, StudioNode } from '../../node';
import { p, type TextValue } from '../../props';
import {
  LOOK_PROPS, alpha, arrive, box, clamp01, glare, hair, layer, line,
  muted, shadow, shown, spring, surface, wide, type Look,
} from './kit';
import { STATION_PROPS, glide, station, type Station } from './world';

interface Props extends Look, Station {
  names: TextValue[]; notes?: TextValue[]; one?: TextValue;
  labels?: TextValue[]; values?: TextValue[]; joinAt: number;
}

interface Rect { x: number; y: number; w: number; h: number; turn: number }

const FEW: Rect[] = [{ x: 65, y: 606, w: 800, h: 196, turn: 12 },
  { x: 215, y: 826, w: 800, h: 196, turn: -12 },
  { x: 90, y: 1046, w: 800, h: 196, turn: 9 }];
const HEAD = 122;
const TOP = 590;

/** Where each of `n` windows hangs: a staircase for two or three, two
 * columns at different heights for more. */
export function apart(n: number): Rect[] {
  if (n <= 3) return FEW.slice(0, n);
  const rows = Math.ceil(n / 2);
  const h = Math.min(170, Math.floor((630 - 22 * (rows - 1)) / rows));
  return Array.from({ length: n }, (_v, i) => {
    const alone = i === n - 1 && n % 2 === 1;
    return { x: alone ? 315 : 77 + (i % 2) * 478,
      y: 606 + Math.floor(i / 2) * (h + 22), w: 448, h,
      turn: alone ? 0 : (i % 2 ? -9 : 9) };
  });
}

/** Where row `i` of the one system sits, of `n`. */
function rowRect(i: number, n: number): Rect {
  const h = Math.floor((1236 - TOP - HEAD - 12 * n) / n);
  return { x: 89, y: TOP + HEAD + i * (h + 12), w: 902, h, turn: 0 };
}

const mixRect = (a: Rect, b: Rect, t: number): Rect => ({
  x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t,
  w: a.w + (b.w - a.w) * t, h: a.h + (b.h - a.h) * t,
  turn: a.turn * (1 - t) });

/** Hanging still is not allowed: each window drifts in its own time. */
const hung = (ctx: Ctx, r: Rect, i: number): Rect => ({ ...r,
  x: r.x + 14 * Math.sin(ctx.frame / 19 + i * 2.1),
  y: r.y + 10 * Math.cos(ctx.frame / 23 + i * 1.3),
  turn: r.turn + 4 * Math.sin(ctx.frame / 27 + i) });

const dots = (r: Rect, pr: Props): StudioNode[] => [0, 1, 2].map((d) =>
  box(`d${d}`, r.x + r.w - 96 + d * 26, r.y + 22, 14, 14,
    { borderRadius: 7, background: alpha(pr.ink, 0.25) }));

/** A window's name and what it holds, shrunk to the window. */
function held(ctx: Ctx, pr: Props, i: number, r: Rect): StudioNode[] {
  const name = pr.names[i];
  const note = pr.notes?.[i];
  const few = r.w > 500;
  const fit = (t: TextValue, size: number, weight: number): number =>
    Math.min(size, Math.floor(size * (r.w - 70)
      / wide(ctx, t.text, { lang: t.lang, size, weight })));
  if (!name) return [];
  const top = note ? r.y + (few ? 26 : r.h / 2 - 52) : r.y + r.h / 2 - 34;
  return [line(ctx, 'name', name.text, r.x + 36, top, r.w - 56,
    { lang: name.lang, size: fit(name, few ? 62 : 46, 700), color: pr.ink }),
  ...(note ? [line(ctx, 'note', note.text, r.x + 36,
    top + (few ? 84 : 62), r.w - 56, { lang: note.lang,
      size: fit(note, few ? 46 : 32, 400), color: muted(pr),
      weight: 400 })] : [])];
}

function words(ctx: Ctx, pr: Props, i: number, r: Rect,
  k: number): StudioNode[] {
  const a = k < 0.5 ? clamp01(1 - k * 3) : 0;
  const b = k > 0.5 ? clamp01((k - 0.75) * 4) : 0;
  const label = pr.labels?.[i];
  const value = pr.values?.[i];
  const mid = r.y + r.h / 2;
  const tight = r.h < 110;
  return [...(a > 0 ? [layer(ctx, 'apart', held(ctx, pr, i, r),
    { opacity: a })] : []),
  ...(b > 0 && label && value ? [layer(ctx, 'one', [
    line(ctx, 'label', label.text, r.x + 40, mid - (tight ? 45 : 58),
      r.w - 80, { lang: label.lang, size: tight ? 36 : 46, color: pr.ink }),
    line(ctx, 'value', value.text, r.x + 40, mid + (tight ? 2 : 3),
      r.w - 80, { lang: value.lang, size: tight ? 32 : 42,
        color: muted(pr), weight: 400 })], { opacity: b })] : [])];
}

function windowOf(ctx: Ctx, pr: Props, i: number, k: number): StudioNode {
  const count = pr.names.length;
  const rows = pr.one ? (pr.labels?.length ?? 1) : count;
  const extra = i >= count;
  const at = apart(count)[i % count] as Rect;
  const from = hung(ctx, at, i);
  // several windows gather into one row; a spare row rises from below
  const to = rowRect(i % rows, rows);
  const r = pr.one ? mixRect(extra ? { ...to, y: 1500 } : from, to, k) : from;
  const enter = spring(ctx.frame, -10 + i * 3, 20);
  const seen = extra ? clamp01((k - 0.6) * 4)
    : 1 - (i >= rows ? clamp01((k - 0.55) * 4) : 0);
  return layer(ctx, `w${i}`, [box('bg', r.x, r.y, r.w, r.h, {
    background: surface(pr), borderRadius: 30, boxShadow: shadow,
    border: hair(pr), overflow: 'hidden' }, [glare(ctx, 180, r.h)]),
  box('bar', r.x, r.y + 18, 9, r.h - 36, { background: pr.accent,
    borderRadius: 5 }),
  ...(k < 0.4 ? dots(r, pr) : []),
  ...words(ctx, pr, i < rows || k < 0.5 ? i : -1, r, k)],
  { opacity: seen, transformOrigin: `${r.x + r.w / 2}px ${r.y + r.h / 2}px`,
    transform: `perspective(1600px) rotateY(${r.turn}deg) scale(${
      0.9 + 0.1 * enter})` });
}

/** A dashed link that does not reach: a gap where it should meet. */
function broken(ctx: Ctx, pr: Props, i: number, k: number): StudioNode[] {
  if (k > 0.1 || pr.names.length > 3 || i + 1 >= pr.names.length) return [];
  const a = hung(ctx, apart(pr.names.length)[i] as Rect, i);
  const x = i % 2 ? 390 : 690;
  const y = a.y + a.h + 2;
  const dash = `repeating-linear-gradient(to bottom, ${alpha(pr.accent, 0.9)
  } 0 9px, transparent 9px 17px)`;
  const blink = 0.55 + 0.45 * Math.abs(Math.sin(ctx.frame / 7 + i * 2));
  return [layer(ctx, `l${i}`, [box('up', x, y, 6, 12, { background: dash }),
    box('down', x, y + 30, 6, 12, { background: dash }),
    box('gap', x - 9, y + 17, 24, 6, { background: pr.accent,
      transform: 'rotate(-35deg)' })], { opacity: blink })];
}

function panel(ctx: Ctx, pr: Props, k: number): StudioNode[] {
  if (!pr.one || k <= 0) return [];
  const t = arrive(ctx.frame, pr.joinAt + 6, 22);
  const h = 1248 - TOP;
  return [layer(ctx, 'panel', [box('bg', 65, TOP, 950, h, {
    borderRadius: 48, background: alpha(pr.ground, 0.9), boxShadow: shadow,
    border: `3px solid ${alpha(pr.accent, 0.8)}` }),
  line(ctx, 'title', pr.one.text, 105, TOP + 32, 870,
    { lang: pr.one.lang, size: 50, color: pr.ink })],
  { opacity: shown(ctx.frame, pr.joinAt + 6),
    transformOrigin: '540px 920px',
    transform: `scale(${1.12 - 0.12 * t})` })];
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const k = pr.one ? glide(clamp01((ctx.frame - pr.joinAt) / 34)) : 0;
  const n = pr.one ? Math.max(pr.labels?.length ?? 0, pr.names.length)
    : pr.names.length;
  const nums = Array.from({ length: n }, (_v, i) => i);
  return [station(ctx, pr, [...panel(ctx, pr, k),
    ...nums.map((i) => windowOf(ctx, pr, i, k)),
    ...nums.flatMap((i) => broken(ctx, pr, i, k))])];
}

export const storySystems = defineComponent<Props>({
  meta: {
    id: 'story-systems', family: 'story',
    purpose: 'Separate systems hanging apart with broken links, or flying '
      + 'together into one system with a row for each part.',
    notFor: 'A copy of anyone\'s real screen, or naming a rival.',
    languages: ['en', 'ar'],
    example: { from: 0, to: 119, props: {
      names: [{ text: 'Quotes', lang: 'en' }, { text: 'Clients',
        lang: 'en' }], notes: [{ text: 'On its own', lang: 'en' },
        { text: 'On its own', lang: 'en' }] } },
  },
  props: [
    p.texts('names', 'The separate systems, two to nine.'),
    p.texts('notes', 'One short line of what each holds.',
      { optional: true }),
    p.text('one', 'The one system they become.', { optional: true }),
    p.texts('labels', 'Each row of the one system.', { optional: true }),
    p.texts('values', 'Who works in that row, on what.',
      { optional: true }),
    p.int('joinAt', 'The frame they start to join.',
      { def: 8, min: -60, max: 600 }),
    ...STATION_PROPS, ...LOOK_PROPS,
  ],
  render,
});
