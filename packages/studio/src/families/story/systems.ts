// Separate systems as separate windows hanging at different depths, the
// links between them broken; told to join, they turn flat, fly together
// and become one system, each now a row of it with its own access.
import { defineComponent } from '../../component';
import type { Ctx, StudioNode } from '../../node';
import { p, type TextValue } from '../../props';
import {
  LOOK_PROPS, alpha, arrive, box, clamp01, glare, hair, layer, line,
  muted, shadow, shown, spring, surface, type Look,
} from './kit';
import { STATION_PROPS, glide, station, type Station } from './world';

interface Props extends Look, Station {
  names: TextValue[]; notes: TextValue[]; one?: TextValue;
  labels?: TextValue[]; values?: TextValue[]; joinAt: number;
}

interface Rect { x: number; y: number; w: number; h: number; turn: number }

const APART: Rect[] = [{ x: 65, y: 606, w: 800, h: 196, turn: 12 },
  { x: 215, y: 826, w: 800, h: 196, turn: -12 },
  { x: 90, y: 1046, w: 800, h: 196, turn: 9 }];
const HEAD = 122;
const TOP = 590;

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
  box(`d${d}`, r.x + r.w - 110 + d * 30, r.y + 30, 16, 16,
    { borderRadius: 8, background: alpha(pr.ink, 0.25) }));

function words(ctx: Ctx, pr: Props, i: number, r: Rect,
  k: number): StudioNode[] {
  const a = k < 0.5 ? clamp01(1 - k * 3) : 0;
  const b = k > 0.5 ? clamp01((k - 0.75) * 4) : 0;
  const name = pr.names[i];
  const note = pr.notes[i];
  const label = pr.labels?.[i];
  const value = pr.values?.[i];
  const mid = r.y + r.h / 2;
  return [...(a > 0 && name && note ? [layer(ctx, 'apart', [
    line(ctx, 'name', name.text, r.x + 36, r.y + 26, r.w - 170,
      { lang: name.lang, size: 62, color: pr.ink }),
    line(ctx, 'note', note.text, r.x + 36, r.y + 110, r.w - 72,
      { lang: note.lang, size: 46, color: muted(pr), weight: 400 })],
  { opacity: a })] : []),
  ...(b > 0 && label && value ? [layer(ctx, 'one', [
    line(ctx, 'label', label.text, r.x + 40, mid - 58, r.w - 80,
      { lang: label.lang, size: 46, color: pr.ink }),
    line(ctx, 'value', value.text, r.x + 40, mid + 3, r.w - 80,
      { lang: value.lang, size: 42, color: muted(pr), weight: 400 })],
  { opacity: b })] : [])];
}

function windowOf(ctx: Ctx, pr: Props, i: number, k: number): StudioNode {
  const n = pr.one ? (pr.labels?.length ?? 0) : pr.names.length;
  const extra = i >= pr.names.length;
  const from = hung(ctx, APART[i % 3] as Rect, i);
  const r = pr.one ? mixRect(extra ? { ...rowRect(i, n), y: 1500 } : from,
    rowRect(i, n), k) : from;
  const enter = spring(ctx.frame, -10 + i * 5, 20);
  return layer(ctx, `w${i}`, [box('bg', r.x, r.y, r.w, r.h, {
    background: surface(pr), borderRadius: 34, boxShadow: shadow,
    border: hair(pr), overflow: 'hidden' }, [glare(ctx, 180, r.h)]),
  box('bar', r.x, r.y + 24, 9, r.h - 48, { background: pr.accent,
    borderRadius: 5 }),
  ...(k < 0.4 ? dots(r, pr) : []), ...words(ctx, pr, i, r, k)],
  { transformOrigin: `${r.x + r.w / 2}px ${r.y + r.h / 2}px`,
    transform: `perspective(1600px) rotateY(${r.turn}deg) scale(${
      0.9 + 0.1 * enter})` });
}

/** A dashed link that does not reach: a gap where it should meet. */
function broken(ctx: Ctx, pr: Props, i: number, k: number): StudioNode[] {
  if (k > 0.1 || i + 1 >= pr.names.length) return [];
  const a = hung(ctx, APART[i] as Rect, i);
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
    p.texts('names', 'The separate systems; two or three.'),
    p.texts('notes', 'One short line of what each holds.'),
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
