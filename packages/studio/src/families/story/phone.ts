// The phone that stands in the scene: its body, a screen with a moving
// glare, and the name at the top. Threads and apps are drawn on it.
import type { Ctx, StudioNode } from '../../node';
import { type TextValue } from '../../props';
import { box, line, muted, shadow, type Look } from './kit';

export const PHONE = { x: 75, y: 560, w: 930, h: 1500 };
export const SCREEN = '#111821';
export const RAISED = '#232d39';

export function shell(ctx: Ctx, pr: Look, title: TextValue,
  y: number = PHONE.y): StudioNode[] {
  const { x, w, h } = PHONE;
  const lang = title.lang;
  const sweep = ((ctx.frame * 7) % 2200) - 500;
  const av = box('av', x + 52, y + 68, 80, 80, { borderRadius: 40,
    background: RAISED }, [
    box('h', 26, 16, 28, 28, { borderRadius: 14, background: muted(pr) }),
    box('b', 16, 50, 48, 30, { borderRadius: '24px 24px 0 0',
      background: muted(pr) })]);
  return [box('body', x, y, w, h, { borderRadius: 110,
    background: '#05070a', boxShadow: `${shadow}, inset 0 0 0 3px #3a4452` }),
  box('screen', x + 22, y + 22, w - 44, h - 44, { borderRadius: 90,
    background: SCREEN, overflow: 'hidden' }, [box('glare', sweep, -100,
    230, h + 200, { transform: 'rotate(14deg)',
      background: 'linear-gradient(90deg, rgba(255,255,255,0), '
        + 'rgba(255,255,255,0.075), rgba(255,255,255,0))' })]),
  box('island', 440, y + 40, 200, 26, { borderRadius: 13,
    background: '#05070a' }), av,
  line(ctx, 'who', title.text, x + 156, y + 78, w - 220,
    { lang, size: 50, color: pr.ink }),
  box('rule', x + 40, y + 166, w - 80, 2,
    { background: 'rgba(255,255,255,0.08)' })];
}
