// A message thread on a phone that stands in the scene: the sender, then
// bubbles one by one, each announced by typing dots and felt by the
// phone as it lands. Theirs on the left, ours lit.
import { defineComponent } from '../../component';
import type { Ctx, StudioNode } from '../../node';
import { p, type TextValue } from '../../props';
import {
  LOOK_PROPS, box, clamp01, framesOf, layer, line, lines, muted, readable, shadow,
  shown, spring, wide, type Look,
} from './kit';
import { PHONE, RAISED, shell } from './phone';
import { STATION_PROPS, glide, station, type Station } from './world';

interface Props extends Look, Station {
  who: TextValue; messages: TextValue[]; sides: string; at: string;
}

const LEFT = 122;
const RIGHT = 958;
const HEAD = 176;
const FLOOR = 1222;
const THEIRS = RAISED;

interface Bubble { rows: string[]; w: number; h: number; ours: boolean }
interface Thread { size: number; all: Bubble[] }

const leadOf = (size: number): number => Math.round(size * 1.34);

function measured(ctx: Ctx, pr: Props, size: number): Bubble[] {
  const sides = pr.sides.split(',');
  return pr.messages.map((m, i) => {
    const o = { lang: m.lang, size, weight: 400 };
    const rows = lines(ctx, m.text, 740, o);
    const w = Math.max(...rows.map((r) => wide(ctx, r, o))) + 72;
    return { rows, w, h: rows.length * leadOf(size) + 40,
      ours: sides[i] === 'us' };
  });
}

const height = (all: Bubble[]): number =>
  all.reduce((n, b) => n + b.h + 20, -20);
const ROOM = FLOOR - PHONE.y - HEAD;
/** Never smaller than this: a longer thread scrolls, as a phone does. */
const LEAST = 52;

/** The largest text at which the whole thread stands above the floor. */
function thread(ctx: Ctx, pr: Props): Thread {
  for (let size = pr.messages.length > 1 ? 98 : 126; ; size -= 4) {
    const all = measured(ctx, pr, size);
    if (height(all) <= ROOM || size <= LEAST) return { size, all };
  }
}

/** How far the thread has scrolled up to keep the newest in sight. */
const scrolled = (ctx: Ctx, t: Thread, at: number[]): number =>
  t.all.reduce((y, _b, i) => {
    const over = height(t.all.slice(0, i + 1)) - ROOM;
    return Math.max(y, over * glide(clamp01((ctx.frame - (at[i] ?? 0) + 6)
      / 14)));
  }, 0);

const dots = (ctx: Ctx, pr: Props, x: number, y: number): StudioNode =>
  box('typing', x, y, 160, 86, { borderRadius: 34, background: THEIRS },
    [0, 1, 2].map((i) => box(`d${i}`, 40 + i * 30,
      36 - 11 * Math.max(0, Math.sin((ctx.frame - i * 4) / 3)), 18, 18,
      { borderRadius: 9, background: muted(pr) })));

function bubble(ctx: Ctx, pr: Props, t: Thread, i: number, y: number,
  at: number): StudioNode {
  const b = t.all[i] as Bubble;
  const m = pr.messages[i] as TextValue;
  const right = b.ours !== (m.lang === 'ar');
  const x = right ? RIGHT - b.w : LEFT;
  const colour = b.ours ? readable(pr.accent, pr.ground, pr.ink) : pr.ink;
  const k = spring(ctx.frame, at, 18);
  const corner = right ? '36px 36px 10px 36px' : '36px 36px 36px 10px';
  return layer(ctx, `b${i}`, [box('bg', x, y, b.w, b.h, {
    background: b.ours ? pr.accent : THEIRS, borderRadius: corner,
    boxShadow: shadow }),
  ...b.rows.map((r, n) => line(ctx, `t${n}`, r, x + 36,
    y + 20 + n * leadOf(t.size), b.w - 72, { lang: m.lang, size: t.size,
      weight: 400, color: colour }))],
  { opacity: shown(ctx.frame, at), transformOrigin:
    `${right ? x + b.w : x}px ${y + b.h}px`,
  transform: `scale(${0.6 + 0.4 * k}) translate(0px, ${(1 - k) * 90}px)` });
}

/** The jolt of the phone as a message lands, decaying. */
const jolt = (f: number, at: number[]): number => at.reduce((n, a) => {
  const d = f - a;
  return d >= 0 && d < 20 ? n + 14 * Math.exp(-d / 5) * Math.sin(d) : n;
}, 0);

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const at = framesOf(pr.at);
  const t = thread(ctx, pr);
  const out: StudioNode[] = shell(ctx, pr, pr.who);
  const up = scrolled(ctx, t, at);
  let y = PHONE.y + HEAD - up;
  t.all.forEach((b, i) => {
    const start = at[i] ?? 0;
    // what has scrolled under the sender's name is gone from the screen
    const there = y >= PHONE.y + HEAD - 30;
    if (ctx.frame >= start) {
      if (there) out.push(bubble(ctx, pr, t, i, y, start));
    } else if (i === 0 || ctx.frame >= (at[i - 1] ?? 0) + 8) {
      out.push(dots(ctx, pr, LEFT, y));
    }
    y += b.h + 20;
  });
  const phone = layer(ctx, 'phone', out, { transform:
    `translate(0px, ${jolt(ctx.frame, at)}px)` });
  return [station(ctx, pr, [phone])];
}

export const storyChat = defineComponent<Props>({
  meta: {
    id: 'story-chat', family: 'story',
    purpose: 'A message thread arriving on a phone in the scene, the '
      + 'moment a story film opens or turns on.',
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
    p.texts('messages', 'The short messages, oldest first.'),
    p.str('sides', 'them or us for each message, by commas.'),
    p.str('at', 'The frame each message lands, by commas.'),
    ...STATION_PROPS, ...LOOK_PROPS,
  ],
  render,
});
