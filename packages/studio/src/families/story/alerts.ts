// Notifications dropping onto one another, the newest on top: what a
// working day looks like from the lock screen.
import { defineComponent } from '../../component';
import type { Ctx, StudioNode } from '../../node';
import { p, type TextValue } from '../../props';
import {
  GRID, LOOK_PROPS, alpha, box, framesOf, hair, layer, line, lines, muted,
  room, shadow, shown, sit, spring, surface, type Look,
} from './kit';
import { STATION_PROPS, station, type Station } from './world';

interface Props extends Look, Station {
  from: TextValue[]; body: TextValue[]; times?: string; urgent: number;
  at: string;
}

const BODY = 54;
const GAP = 20;

const heightOf = (ctx: Ctx, m: TextValue): number => 118 + 68 * lines(ctx,
  m.text, room(ctx) - 150, { lang: m.lang, size: BODY, weight: 400 }).length;

function card(ctx: Ctx, pr: Props, i: number, y: number, h: number,
  t: number, at: number): StudioNode {
  const from = pr.from[i] as TextValue;
  const body = pr.body[i] as TextValue;
  const lang = body.lang;
  const rtl = lang === 'ar';
  const x = ctx.safe.left;
  const w = room(ctx);
  const hot = pr.urgent === i;
  const time = (pr.times ?? '').split(',')[i] ?? '';
  const tx = rtl ? x + 30 : x + 122;
  const rows = lines(ctx, body.text, w - 150, { lang, size: BODY,
    weight: 400 });
  return layer(ctx, `n${i}`, [box('bg', x, y, w, h, {
    background: surface(pr), borderRadius: 40, boxShadow: shadow,
    border: hot ? `3px solid ${pr.accent}` : hair(pr) }),
  box('icon', rtl ? x + w - 96 : x + 30, y + 30, 66, 66, { borderRadius: 18,
    background: hot ? pr.accent : alpha(pr.ink, 0.13) }),
  line(ctx, 'from', from.text, tx, y + 22, w - 152, { lang, size: 40,
    color: muted(pr) }),
  ...(time ? [line(ctx, 'time', time, tx, y + 22, w - 152, { lang: 'en',
    size: 36, color: muted(pr), weight: 400, align: rtl ? 'start'
      : 'end' })] : []),
  ...rows.map((r, n) => line(ctx, `b${n}`, r, tx, y + 82 + n * 68,
    w - 150, { lang, size: BODY, color: pr.ink, weight: 400 }))],
  { opacity: shown(ctx.frame, at),
    transform: `translate(0px, ${(1 - t) * -90}px)` });
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const at = framesOf(pr.at);
  const hs = pr.body.map((m) => heightOf(ctx, m));
  const out: StudioNode[] = [];
  pr.body.forEach((_m, i) => {
    const start = at[i] ?? 0;
    if (ctx.frame < start) return;
    // every later card pushes this one down as it arrives
    const down = pr.body.reduce((n, _x, j) => (j > i ? n
      + ((hs[j] ?? 0) + GAP) * Math.min(1, spring(ctx.frame, at[j] ?? 0))
      : n), 0);
    const top = GRID.stage + sit(hs.reduce((n, h) => n + h + GAP, 0));
    out.push(card(ctx, pr, i, top + down, hs[i] ?? 0,
      spring(ctx.frame, start), start));
  });
  return [station(ctx, pr, [layer(ctx, 'alerts', out)])];
}

export const storyAlerts = defineComponent<Props>({
  meta: {
    id: 'story-alerts', family: 'story',
    purpose: 'Phone notifications landing on one another, for a day '
      + 'that piles up or a system that answers.',
    notFor: 'Another company\'s app name or look.',
    languages: ['en', 'ar'],
    example: { from: 0, to: 119, props: {
      from: [{ text: 'Email', lang: 'en' }],
      body: [{ text: 'Renewal due today', lang: 'en' }], at: '8' } },
  },
  props: [
    p.texts('from', 'The source of each card: an app or a role.'),
    p.texts('body', 'The line of each card; up to three cards.'),
    p.str('times', 'A clock time for each, by commas.', { optional: true }),
    p.int('urgent', 'The card lit in the accent; -1 for none.',
      { def: -1, min: -1, max: 2 }),
    p.str('at', 'The frame each card lands, by commas.'),
    ...STATION_PROPS, ...LOOK_PROPS,
  ],
  render,
});
