// A message thread as it lands on a phone: the sender, then bubbles one
// by one, each announced by typing dots. Theirs on the left, ours lit.
import { defineComponent } from '../../component';
import type { Ctx, StudioNode } from '../../node';
import { p, type TextValue } from '../../props';
import {
  EXIT_PROP, GRID, LOOK_PROPS, box, framesOf, hair, layer, leaving, line,
  lines, muted, readable, room, shadow, shown, sit, spring, surface, wide,
  type Look,
} from './kit';

interface Props extends Look {
  who: TextValue; note?: TextValue; messages: TextValue[]; sides: string;
  at: string; exitFrames: number;
}

/** A short thread is set larger: it is the whole moment. */
const sizeOf = (pr: Props): number => (pr.messages.length > 2 ? 62 : 76);
const leadOf = (pr: Props): number => Math.round(sizeOf(pr) * 1.3);

function header(ctx: Ctx, pr: Props, y: number): StudioNode[] {
  const x = ctx.safe.left;
  const lang = pr.who.lang;
  const t = spring(ctx.frame, 0);
  const dot = box('av', lang === 'ar' ? x + room(ctx) - 78 : x, y, 78, 78,
    { borderRadius: 39, background: surface(pr), border: hair(pr) }, [
      box('h', 25, 16, 27, 27, { borderRadius: 14, background: muted(pr) }),
      box('b', 15, 48, 47, 30, { borderRadius: '24px 24px 0 0',
        background: muted(pr) })]);
  const tx = lang === 'ar' ? x : x + 100;
  return [layer(ctx, 'head', [dot,
    line(ctx, 'who', pr.who.text, tx, y + 2, room(ctx) - 100,
      { lang, size: 52, color: pr.ink }),
    ...(pr.note ? [line(ctx, 'note', pr.note.text, tx, y + 50,
      room(ctx) - 100, { lang, size: 36, color: muted(pr), weight: 400 })]
      : [])], { opacity: Math.min(1, t * 2) })];
}

interface Bubble { rows: string[]; w: number; h: number; ours: boolean }

function measured(ctx: Ctx, pr: Props): Bubble[] {
  const sides = pr.sides.split(',');
  return pr.messages.map((m, i) => {
    const o = { lang: m.lang, size: sizeOf(pr), weight: 400 };
    const rows = lines(ctx, m.text, 820, o);
    const w = Math.max(...rows.map((r) => wide(ctx, r, o))) + 76;
    return { rows, w, h: rows.length * leadOf(pr) + 44,
      ours: sides[i] === 'us' };
  });
}

const dots = (ctx: Ctx, pr: Props, x: number, y: number): StudioNode =>
  box('typing', x, y, 150, 84, { borderRadius: 34, background: surface(pr) },
    [0, 1, 2].map((i) => box(`d${i}`, 38 + i * 28,
      36 - 7 * Math.max(0, Math.sin((ctx.frame - i * 4) / 3)), 16, 16,
      { borderRadius: 8, background: muted(pr) })));

function bubble(ctx: Ctx, pr: Props, b: Bubble, i: number, y: number,
  at: number): StudioNode {
  const m = pr.messages[i] as TextValue;
  const right = b.ours !== (m.lang === 'ar');
  const x = right ? ctx.safe.left + room(ctx) - b.w : ctx.safe.left;
  const fill = b.ours ? pr.accent : surface(pr);
  const colour = b.ours ? readable(pr.accent, pr.ground, pr.ink) : pr.ink;
  const t = spring(ctx.frame, at);
  const corner = right ? '36px 36px 10px 36px' : '36px 36px 36px 10px';
  return layer(ctx, `b${i}`, [box('bg', x, y, b.w, b.h, {
    background: fill, borderRadius: corner, boxShadow: shadow }),
  ...b.rows.map((r, n) => line(ctx, `t${n}`, r, x + 38,
    y + 22 + n * leadOf(pr), b.w - 76, { lang: m.lang,
      size: sizeOf(pr), weight: 400, color: colour }))],
  { opacity: shown(ctx.frame, at), transformOrigin:
    `${right ? x + b.w : x}px ${y + b.h}px`,
  transform: `scale(${0.82 + 0.18 * t}) translate(0px, ${(1 - t) * 40}px)` });
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const at = framesOf(pr.at);
  const all = measured(ctx, pr);
  const top = GRID.stage
    + sit(118 + all.reduce((n, b) => n + b.h + 22, 0));
  const out: StudioNode[] = header(ctx, pr, top);
  let y = top + 118;
  all.forEach((b, i) => {
    const start = at[i] ?? 0;
    if (ctx.frame >= start) out.push(bubble(ctx, pr, b, i, y, start));
    else if (ctx.frame >= start - 14 && (i === 0 || ctx.frame
      >= (at[i - 1] ?? 0))) out.push(dots(ctx, pr, ctx.safe.left, y));
    y += b.h + 22;
  });
  return [layer(ctx, 'chat', out, leaving(ctx, pr.exitFrames))];
}

export const storyChat = defineComponent<Props>({
  meta: {
    id: 'story-chat', family: 'story',
    purpose: 'A message thread arriving bubble by bubble, the moment a '
      + 'story film opens or turns on.',
    notFor: 'A real person\'s words or name: senders are roles.',
    languages: ['en', 'ar'],
    example: { from: 0, to: 119, props: {
      who: { text: 'Client', lang: 'en' },
      messages: [{ text: 'Is my car still covered?', lang: 'en' },
        { text: 'Checking now.', lang: 'en' }],
      sides: 'them,us', at: '10,50' } },
  },
  props: [
    p.text('who', 'Who writes: a role, never a name.'),
    p.text('note', 'A small line under the sender.', { optional: true }),
    p.texts('messages', 'The short messages, oldest first.'),
    p.str('sides', 'them or us for each message, by commas.'),
    p.str('at', 'The frame each message lands, by commas.'),
    EXIT_PROP, ...LOOK_PROPS,
  ],
  render,
});
