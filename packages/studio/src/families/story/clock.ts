// The exact moment: the time set very large, the day under it, and a
// thin rule that runs out while the reader takes it in.
import { defineComponent } from '../../component';
import type { Ctx, StudioNode } from '../../node';
import { p, type TextValue } from '../../props';
import {
  EXIT_PROP, GRID, LOOK_PROPS, alpha, arrive, box, layer, leaving, line,
  muted, room, shown, type Look,
} from './kit';

interface Props extends Look {
  time: string; day?: TextValue; start: number; exitFrames: number;
}

function digits(ctx: Ctx, pr: Props): StudioNode[] {
  const x = ctx.safe.left;
  const cell = (c: string): number => (c === ':' ? 108 : 196);
  const chars = [...pr.time];
  let at = x + (room(ctx) - chars.reduce((n, c) => n + cell(c), 0)) / 2;
  return chars.map((c, i) => {
    const t = arrive(ctx.frame, pr.start + i * 3, 18);
    const here = at;
    at += cell(c);
    return layer(ctx, `d${i}`, [line(ctx, 'c', c, here, GRID.stage + 40,
      cell(c), { lang: 'en', size: 300, color: pr.ink,
        align: 'centre' })], { opacity: shown(ctx.frame, pr.start + i * 3),
      transform: `translate(0px, ${(1 - t) * 130}px)` });
  });
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const x = ctx.safe.left;
  const run = Math.min(1, Math.max(0, (ctx.frame - 8) / (ctx.length - 16)));
  const day = pr.day ? [layer(ctx, 'day', [line(ctx, 'day', pr.day.text, x,
    GRID.stage + 450, room(ctx), { lang: pr.day.lang, size: 46,
      color: muted(pr), weight: 400, align: 'centre' })],
  { opacity: shown(ctx.frame, pr.start + 14) })] : [];
  return [layer(ctx, 'clock', [...digits(ctx, pr),
    box('track', x + 225, GRID.stage + 545, 500, 8, { borderRadius: 4,
      background: alpha(pr.ink, 0.12) }),
    box('run', x + 225, GRID.stage + 545, 500 * run, 8, { borderRadius: 4,
      background: pr.accent }),
    ...day], leaving(ctx, pr.exitFrames))];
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
    EXIT_PROP, ...LOOK_PROPS,
  ],
  check: (pr) => (/^\d{1,2}:\d{2}$/.test(pr.time) ? []
    : ['property "time": a time of day such as 17:40']),
  render,
});
