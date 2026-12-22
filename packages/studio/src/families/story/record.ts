// One record on one card: its name, its rows arriving, and the row the
// story turns on lit with a bar that sweeps across it.
import { defineComponent } from '../../component';
import type { Ctx, StudioNode } from '../../node';
import { p, type TextValue } from '../../props';
import {
  GRID, LOOK_PROPS, alpha, arrive, box, framesOf, hair, layer,
  line, muted, room, shadow, shown, sit, spring, surface, type Look,
  glare,
} from './kit';
import { STATION_PROPS, station, type Station } from './world';

interface Props extends Look, Station {
  title: TextValue; labels: TextValue[]; values: TextValue[]; flag: number;
  tag?: TextValue; at: string; flagAt: number;
}

const HEAD = 150;
/** Few rows are set taller, so the card holds the stage. */
const rowOf = (pr: Props): number => (pr.labels.length > 2
  ? Math.min(164, Math.floor((1236 - GRID.stage - HEAD - 16)
    / pr.labels.length)) : 224);

function row(ctx: Ctx, pr: Props, i: number, at: number,
  top: number): StudioNode {
  const label = pr.labels[i] as TextValue;
  const value = pr.values[i] as TextValue;
  const lang = value.lang;
  const rtl = lang === 'ar';
  const ROW = rowOf(pr);
  const y = top + HEAD + i * ROW;
  const x = ctx.safe.left + 44;
  const w = room(ctx) - 88;
  const t = arrive(ctx.frame, at, 16);
  const lit = pr.flag === i ? arrive(ctx.frame, pr.flagAt, 18) : 0;
  return layer(ctx, `r${i}`, [
    box('rule', x, y, w, 1.5, { background: alpha(pr.ink, 0.1) }),
    ...(lit ? [box('lit', ctx.safe.left + 20, y + 12, (room(ctx) - 40) * lit,
      ROW - 22, { background: alpha(pr.accent, 0.17), borderRadius: 24,
        borderLeft: `8px solid ${pr.accent}` })] : []),
    line(ctx, 'l', label.text, x, y + ROW / 2 - 68, w, { lang, size: 42,
      color: muted(pr), weight: 400 }),
    line(ctx, 'v', value.text, x, y + ROW / 2 - 8, w, { lang, size: 64,
      color: pr.ink })],
  { opacity: shown(ctx.frame, at),
    transform: `translate(${(1 - t) * (rtl ? -60 : 60)}px, 0px)` });
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const at = framesOf(pr.at);
  const lang = pr.title.lang;
  const t = spring(ctx.frame, 0, 20);
  const h = HEAD + pr.labels.length * rowOf(pr) + 16;
  const x = ctx.safe.left;
  const top = GRID.stage + sit(h);
  const card: StudioNode[] = [box('bg', x, top, room(ctx), h, {
    background: surface(pr), borderRadius: 48, boxShadow: shadow,
    border: hair(pr), overflow: 'hidden' }, [glare(ctx, 230, h)]),
  line(ctx, 'title', pr.title.text, x + 44, top + 44,
    room(ctx) - 88, { lang, size: 64, color: pr.ink }),
  ...(pr.tag ? [line(ctx, 'tag', pr.tag.text, x + 44, top + 62,
    room(ctx) - 88, { lang: pr.tag.lang, size: 34, color: muted(pr),
      weight: 400, align: 'end' })] : [])];
  const rows = pr.labels.map((_l, i) => (ctx.frame >= (at[i] ?? 0)
    ? row(ctx, pr, i, at[i] ?? 0, top) : box(`r${i}`, 0, 0, 0, 0)));
  const inside = [layer(ctx, 'in', [...card, ...rows], {
    opacity: Math.min(1, t * 2),
    transform: `translate(0px, ${(1 - t) * 110}px)` })];
  return [station(ctx, pr, inside)];
}

export const storyRecord = defineComponent<Props>({
  meta: {
    id: 'story-record', family: 'story',
    purpose: 'One record on a card, its rows arriving and the decisive '
      + 'one lit: the answer a story film turns to.',
    notFor: 'A copy of a real screen, or anyone\'s real data.',
    languages: ['en', 'ar'],
    example: { from: 0, to: 119, props: {
      title: { text: 'Motor policy', lang: 'en' },
      labels: [{ text: 'Cover', lang: 'en' }],
      values: [{ text: 'Active until March', lang: 'en' }], at: '12' } },
  },
  props: [
    p.text('title', 'The name of the record.'),
    p.texts('labels', 'The label of each row; up to four.'),
    p.texts('values', 'The value of each row.'),
    p.int('flag', 'The row the story turns on; -1 for none.',
      { def: -1, min: -1, max: 3 }),
    p.text('tag', 'A small mark, such as Example.', { optional: true }),
    p.str('at', 'The frame each row arrives, by commas.'),
    p.int('flagAt', 'The frame the row is lit.',
      { def: 40, min: 0, max: 600 }),
    ...STATION_PROPS, ...LOOK_PROPS,
  ],
  render,
});
