// The close: the client's own wordmark on the ground, their line under
// it, and one short rule in the accent drawn between them.
import { defineComponent } from '../../component';
import type { Ctx, StudioNode } from '../../node';
import { p, type TextValue } from '../../props';
import {
  LOOK_PROPS, arrive, box, layer, line, lines, muted, room, shown,
  spring, type Look,
} from './kit';

interface Props extends Look {
  wordmark?: string; name: TextValue; product?: TextValue;
}

function mark(ctx: Ctx, pr: Props): StudioNode {
  const x = ctx.safe.left;
  const t = spring(ctx.frame, 4, 24);
  const body = pr.wordmark ? { key: 'img', tag: 'img' as const,
    src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
      pr.wordmark)}`, style: { position: 'absolute', left: x + 115,
      top: 700, width: room(ctx) - 230, height: 190,
      objectFit: 'contain' } }
    : line(ctx, 'name', pr.name.text, x, 590, room(ctx), { lang:
      pr.name.lang, size: 100, color: pr.ink, align: 'centre' });
  return layer(ctx, 'mark', [body], { opacity: shown(ctx.frame, 4),
    transformOrigin: '540px 650px', transform: `scale(${0.9 + 0.1 * t})` });
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const x = ctx.safe.left;
  const rule = 220 * arrive(ctx.frame, 14, 20);
  const product = pr.product ? lines(ctx, pr.product.text, room(ctx) - 80,
    { lang: pr.product.lang, size: 56 }).map((r, i) => line(ctx, `p${i}`, r,
    x + 40, 990 + i * 74, room(ctx) - 80, { lang: pr.product!.lang,
      size: 56, color: muted(pr), align: 'centre' })) : [];
  return [layer(ctx, 'end', [mark(ctx, pr),
    box('rule', 540 - rule / 2, 935, rule, 8, { borderRadius: 4,
      background: pr.accent }),
    layer(ctx, 'product', product, { opacity: shown(ctx.frame, 20),
      transform: `translate(0px, ${(1 - arrive(ctx.frame, 20)) * 30}px)` })])];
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
    ...LOOK_PROPS,
  ],
  render,
});
