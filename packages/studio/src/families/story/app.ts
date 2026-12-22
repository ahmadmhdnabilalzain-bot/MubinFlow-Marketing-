// The customer's own app on the same phone: its name, then what it does,
// one large tile after another, each picked out in turn so the screen
// keeps working while it is read.
import { defineComponent } from '../../component';
import type { Ctx, StudioNode } from '../../node';
import { p, type TextValue } from '../../props';
import {
  LOOK_PROPS, alpha, box, framesOf, layer, line, lines, shadow, shown,
  spring, type Look,
} from './kit';
import { RAISED, shell } from './phone';
import { STATION_PROPS, station, type Station } from './world';

interface Props extends Look, Station {
  title: TextValue; items: TextValue[]; at: string;
}

const PHONE_Y = 560;
const TOP = PHONE_Y + 188;
const FLOOR = 1236;

function tile(ctx: Ctx, pr: Props, i: number, at: number,
  h: number): StudioNode {
  const item = pr.items[i] as TextValue;
  const lang = item.lang;
  const rtl = lang === 'ar';
  const y = TOP + i * (h + 14);
  const k = spring(ctx.frame, at, 20);
  const size = pr.items.length > 2 ? 46 : 58;
  const rows = lines(ctx, item.text, 610, { lang, size });
  const on = Math.floor(Math.max(0, ctx.frame - (framesOf(pr.at).at(-1)
    ?? 0)) / 14) % pr.items.length === i;
  const icon = rtl ? 842 : 150;
  const textX = rtl ? 190 : 290;
  return layer(ctx, `t${i}`, [box('bg', 122, y, 836, h, {
    borderRadius: 40, background: on ? alpha(pr.accent, 0.2) : RAISED,
    boxShadow: shadow }),
  box('icon', icon, y + h / 2 - 44, 88, 88, { borderRadius: 26,
    background: pr.accent }),
  box('dot', icon + 26, y + h / 2 - 18, 36, 36, { borderRadius: 18,
    border: `8px solid ${pr.ground}` }),
  ...rows.map((r, n) => line(ctx, `r${n}`, r, textX,
    y + h / 2 - rows.length * size * 0.66 + n * size * 1.34, 610,
    { lang, size, color: pr.ink }))],
  { opacity: shown(ctx.frame, at), transform:
    `translate(0px, ${(1 - k) * 120}px) scale(${0.92 + 0.08 * k})`,
  transformOrigin: `540px ${y + h / 2}px` });
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const at = framesOf(pr.at);
  const n = pr.items.length;
  const h = Math.min(240, Math.floor((FLOOR - TOP - 14 * (n - 1)) / n));
  return [station(ctx, pr, [layer(ctx, 'app', [
    ...shell(ctx, pr, pr.title, PHONE_Y),
    ...pr.items.flatMap((_m, i) => (ctx.frame >= (at[i] ?? 0)
      ? [tile(ctx, pr, i, at[i] ?? 0, h)] : []))])])];
}

export const storyApp = defineComponent<Props>({
  meta: {
    id: 'story-app', family: 'story',
    purpose: 'A customer\'s own app on a phone in the scene: its name and '
      + 'what it does, tile by tile.',
    notFor: 'A copy of a real screen, or anyone\'s real data.',
    languages: ['en', 'ar'],
    example: { from: 0, to: 119, props: {
      title: { text: 'Your app', lang: 'en' },
      items: [{ text: 'Start a claim', lang: 'en' },
        { text: 'See your cover', lang: 'en' }], at: '8,24' } },
  },
  props: [
    p.text('title', 'The name of the app.'),
    p.texts('items', 'What it does; two to four short lines.'),
    p.str('at', 'The frame each tile arrives, by commas.'),
    ...STATION_PROPS, ...LOOK_PROPS,
  ],
  render,
});
