// The places an answer could be hiding: files and notes landing askew,
// one after another, while a search field types what is being looked for.
import { defineComponent } from '../../component';
import type { Ctx, StudioNode } from '../../node';
import { p, type TextValue } from '../../props';
import {
  GRID, LOOK_PROPS, alpha, box, framesOf, hair, layer, line, lines, wide,
  muted, room, shadow, shown, spring, surface, type Look,
} from './kit';
import { STATION_PROPS, station, type Station } from './world';

interface Props extends Look, Station {
  items: TextValue[]; query?: TextValue; at: string;
}

/** One column for a few files, so long names are read; more take two. */
const single = (pr: Props): boolean => pr.items.length < 4;
/** The pile starts a little higher than other moments: it is tallest. */
const TOP = GRID.stage - 30;
/** Card height: as tall as the rows leave room for, above the floor. */
function tall(pr: Props): number {
  const rows = single(pr) ? pr.items.length : Math.ceil(pr.items.length / 2);
  const space = GRID.floor - TOP - (pr.query ? 150 : 20);
  return Math.min(170, Math.floor(space / rows) - 20);
}
const sizeOf = (pr: Props): number => (single(pr) ? 48 : 34);
/** A long name is set smaller until it fits two lines: never cut off. */
function fitting(ctx: Ctx, pr: Props, m: TextValue, w: number): number {
  const o = { lang: m.lang };
  let size = sizeOf(pr);
  while (size > 24 && (lines(ctx, m.text, w, { ...o, size }).length > 2
    || m.text.split(' ').some((t) => wide(ctx, t, { ...o, size }) > w))) {
    size -= 2;
  }
  return size;
}
const TILT = [-2.6, 2.2, 1.6, -2, -1.2, 2.8];
const NUDGE = [0, 22, 26, -8, 6, 18];

function field(ctx: Ctx, pr: Props, q: TextValue): StudioNode {
  const x = ctx.safe.left;
  const rtl = q.lang === 'ar';
  const typed = q.text.slice(0, Math.max(0, Math.floor(ctx.frame / 1.6)));
  return layer(ctx, 'field', [box('bg', x, GRID.stage, room(ctx), 96, {
    borderRadius: 48, background: alpha(pr.ink, 0.07),
    border: `2.5px solid ${alpha(pr.accent, 0.8)}` }),
  box('lens', rtl ? x + room(ctx) - 80 : x + 36, GRID.stage + 30, 26, 26, {
    borderRadius: 18, border: `5px solid ${muted(pr)}` }),
  ...(typed ? [line(ctx, 'q', typed, x + 100, TOP + 12,
    room(ctx) - 200, { lang: q.lang, size: 56, color: pr.ink,
      weight: 400 })] : [])],
  { opacity: shown(ctx.frame, 0) });
}

function file(ctx: Ctx, pr: Props, i: number, at: number): StudioNode {
  const m = pr.items[i] as TextValue;
  const lang = m.lang;
  const rtl = lang === 'ar';
  // a few files stand in one column, so each is read large
  const one = single(pr);
  const H = tall(pr);
  const w = one ? room(ctx) - 90 : (room(ctx) - 34) / 2;
  const x = one ? ctx.safe.left + 20 + (i % 2) * 50
    : ctx.safe.left + (i % 2) * (w + 34);
  const y = TOP + (pr.query ? 150 : 20)
    + (one ? i : Math.floor(i / 2)) * (H + 20)
    + (one ? 0 : NUDGE[i] ?? 0);
  const t = spring(ctx.frame, at, 14);
  const size = fitting(ctx, pr, m, w - 116);
  const rows = lines(ctx, m.text, w - 116, { lang, size }).slice(0, 2);
  return layer(ctx, `f${i}`, [box('bg', x, y, w, H, { borderRadius: 28,
    background: surface(pr), boxShadow: shadow, border: hair(pr) }),
  box('doc', rtl ? x + w - 66 : x + 24, y + 38, 44, 58, {
    borderRadius: '6px 16px 6px 6px', background: alpha(pr.ink, 0.16) }),
  ...rows.map((r, n) => line(ctx, `n${n}`, r, rtl ? x + 20 : x + 88,
    y + H / 2 - (rows.length > 1 ? size : size * 0.62)
      + n * size * 1.16, w - 116,
    { lang, size, color: pr.ink }))],
  { opacity: shown(ctx.frame, at), transformOrigin: `${x + w / 2}px ${y}px`,
    transform: `translate(0px, ${(1 - t) * 60}px) `
      + `rotate(${(TILT[i] ?? 0) * t}deg) scale(${1.12 - 0.12 * t})` });
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const at = framesOf(pr.at);
  const out = pr.items.flatMap((_m, i) => (ctx.frame >= (at[i] ?? 0)
    ? [file(ctx, pr, i, at[i] ?? 0)] : []));
  return [station(ctx, pr, [layer(ctx, 'pile', [...(pr.query
    ? [field(ctx, pr, pr.query)] : []), ...out])])];
}

export const storyPile = defineComponent<Props>({
  meta: {
    id: 'story-pile', family: 'story',
    purpose: 'Files, sheets and notes landing askew under a search, for '
      + 'the moment an answer cannot be found.',
    notFor: 'Real file names, or a person\'s name.',
    languages: ['en', 'ar'],
    example: { from: 0, to: 119, props: {
      items: [{ text: 'quotes_final.xlsx', lang: 'en' }], at: '10' } },
  },
  props: [
    p.texts('items', 'Up to six short file or note names.'),
    p.text('query', 'What is being searched for.', { optional: true }),
    p.str('at', 'The frame each lands, by commas.'),
    ...STATION_PROPS, ...LOOK_PROPS,
  ],
  render,
});
