// The exact moment: the time set very large inside a dial that fills
// while the reader takes it in, the day under it.
import { defineComponent } from '../../component';
import type { Ctx, StudioNode } from '../../node';
import { p, type TextValue } from '../../props';
import {
  LOOK_PROPS, alpha, arrive, box, layer, line,
  hair, muted, room, shadow, shown, surface, type Look,
} from './kit';
import { STATION_PROPS, station, type Station } from './world';

interface Props extends Look, Station {
  time: string; day?: TextValue; start: number;
}

const MID = { x: 540, y: 912, r: 300 };

function digits(ctx: Ctx, pr: Props): StudioNode[] {
  const cell = (c: string): number => (c === ':' ? 58 : 112);
  const chars = [...pr.time];
  let at = MID.x - chars.reduce((n, c) => n + cell(c), 0) / 2;
  return chars.map((c, i) => {
    const t = arrive(ctx.frame, pr.start + i * 3, 18);
    const here = at;
    at += cell(c);
    return layer(ctx, `d${i}`, [line(ctx, 'c', c, here, MID.y - 160,
      cell(c), { lang: 'en', size: 176, color: pr.ink,
        align: 'centre' })], { opacity: shown(ctx.frame, pr.start + i * 3),
      transform: `translate(0px, ${(1 - t) * 90}px)` });
  });
}

/** A dial that fills while the moment is taken in. */
function dial(ctx: Ctx, pr: Props): StudioNode[] {
  const { x, y, r } = MID;
  const run = Math.min(1, Math.max(0, (ctx.frame - 4) / (ctx.length - 10)));
  const turn = Math.round(run * 3600) / 10;
  return [box('card', ctx.safe.left, y - r - 28, room(ctx), 2 * r + 56,
    { borderRadius: 56, background: alpha(pr.ground, 0.72),
      boxShadow: shadow, border: hair(pr) }),
  box('ring', x - r, y - r, 2 * r, 2 * r, { borderRadius: r,
    background: `conic-gradient(${pr.accent} ${turn}deg, `
      + `${alpha(pr.ink, 0.14)} ${turn}deg)` }),
  box('face', x - r + 26, y - r + 26, 2 * r - 52, 2 * r - 52,
    { borderRadius: r, background: surface(pr), boxShadow: shadow }),
  ...Array.from({ length: 12 }, (_v, i) => box(`t${i}`, x - 4,
    y - r + 46, 8, 30, { borderRadius: 4, background: alpha(pr.ink, 0.3),
      transformOrigin: `4px ${r - 46}px`,
      transform: `rotate(${i * 30}deg)` }))];
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const day = pr.day ? [layer(ctx, 'day', [line(ctx, 'day', pr.day.text,
    MID.x - 250, MID.y + 100, 500, { lang: pr.day.lang, size: 52,
      color: muted(pr), weight: 400, align: 'centre' })],
  { opacity: shown(ctx.frame, pr.start + 14) })] : [];
  return [station(ctx, pr, [layer(ctx, 'clock', [...dial(ctx, pr),
    ...digits(ctx, pr), ...day])])];
}

export const storyClock = defineComponent<Props>({
  meta: {
    id: 'story-clock', family: 'story',
    purpose: 'A time of day set very large with its day: the moment a '
      + 'story happens in.',
    notFor: 'A figure that is not a time of day.',
    languages: ['en', 'ar'],
    example: { from: 0, to: 89, props: { time: '17:40',
      day: { text: 'Thursday', lang: 'en' } } },
  },
  props: [
    p.str('time', 'The time, as 17:40.'),
    p.text('day', 'The day or place under it.', { optional: true }),
    p.int('start', 'Frame the first digit starts.',
      { def: 4, min: 0, max: 600 }),
    ...STATION_PROPS, ...LOOK_PROPS,
  ],
  check: (pr) => (/^\d{1,2}:\d{2}$/.test(pr.time) ? []
    : ['property "time": a time of day such as 17:40']),
  render,
});
