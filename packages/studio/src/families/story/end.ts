// The close: the client's own wordmark on the ground, their line under
// it, and one short rule in the accent drawn between them.
import { defineComponent } from '../../component';
import type { Ctx, StudioNode } from '../../node';
import { p, type TextValue } from '../../props';
import {
  LOOK_PROPS, arrive, box, layer, line, lines, muted, readable, room,
  shadow, shown, spring, type Look,
} from './kit';

interface Props extends Look {
  wordmark?: string; name: TextValue; product?: TextValue;
  action?: TextValue;
}

function mark(ctx: Ctx, pr: Props): StudioNode {
  const x = ctx.safe.left;
  const t = spring(ctx.frame, 4, 24);
  const body = pr.wordmark ? { key: 'img', tag: 'img' as const,
    src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
      pr.wordmark)}`, style: { position: 'absolute', left: x + 70,
      top: 660, width: room(ctx) - 140, height: 210,
      objectFit: 'contain' } }
    : line(ctx, 'name', pr.name.text, x, 590, room(ctx), { lang:
      pr.name.lang, size: 100, color: pr.ink, align: 'centre' });
  return layer(ctx, 'mark', [body], { opacity: shown(ctx.frame, 4),
    transformOrigin: '540px 650px', transform: `scale(${0.9 + 0.1 * t})` });
}

/** What to do next, in the brand's own words, on a button. */
function button(ctx: Ctx, pr: Props): StudioNode[] {
  if (!pr.action) return [];
  const { text, lang } = pr.action;
  const x = ctx.safe.left + 20;
  const w = room(ctx) - 40;
  const rows = lines(ctx, text, w - 90, { lang, size: 56 });
  const h = Math.max(190, 76 + rows.length * 70);
  const y = 1236 - h;
  const on = readable(pr.accent, pr.ground, pr.ink);
  const k = spring(ctx.frame, 24, 22);
  const beat = 1 + 0.014 * Math.sin(ctx.frame / 7);
  return [layer(ctx, 'action', [box('pill', x, y, w, h, {
    background: pr.accent, borderRadius: 60, boxShadow: shadow }),
  ...rows.map((r, i) => line(ctx, `a${i}`, r, x + 45,
    y + (h - rows.length * 70) / 2 + i * 70,
    w - 90, { lang, size: 56, color: on, align: 'centre' }))],
  { opacity: shown(ctx.frame, 24), transformOrigin: `540px ${y + h / 2}px`,
    transform: `translate(0px, ${(1 - k) * 80}px) scale(${beat})` })];
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const x = ctx.safe.left;
  const rule = 620 * arrive(ctx.frame, 14, 20);
  const product = pr.product ? lines(ctx, pr.product.text, room(ctx) - 80,
    { lang: pr.product.lang, size: 52 }).map((r, i) => line(ctx, `p${i}`, r,
    x + 40, 916 + i * 62, room(ctx) - 80, { lang: pr.product!.lang,
      size: 52, color: muted(pr), align: 'centre' })) : [];
  const breathe = 1 + 0.035 * (ctx.frame / Math.max(1, ctx.length));
  return [layer(ctx, 'end', [mark(ctx, pr),
    box('rule', 540 - rule / 2, 888, rule, 8, { borderRadius: 4,
      background: pr.accent }),
    layer(ctx, 'product', product, { opacity: shown(ctx.frame, 20),
      transform: `translate(0px, ${(1 - arrive(ctx.frame, 20)) * 30}px)
      ` }), ...button(ctx, pr)], { transformOrigin: '540px 800px',
    transform: `translate(0px, ${8 * Math.sin(ctx.frame / 13)}px) scale(${
      breathe})` })];
}

export const storyEnd = defineComponent<Props>({
  meta: {
    id: 'story-end', family: 'story',
    purpose: 'The last card of a story film: the client\'s wordmark, one '
      + 'accent rule and the product\'s name.',
    notFor: 'A price, an offer or terms (use the end card).',
    languages: ['en', 'ar'],
    example: { from: 0, to: 89, props: {
      name: { text: 'MubinFlow', lang: 'en' } } },
  },
  props: [
    p.str('wordmark', 'The wordmark as SVG text.', { optional: true }),
    p.text('name', 'The brand name, drawn when there is no wordmark.'),
    p.text('product', 'One line under the rule.', { optional: true }),
    p.text('action', 'What to do next, in the brand\'s own filed words.',
      { optional: true }),
    ...LOOK_PROPS,
  ],
  render,
});
