// The studio component: it only turns the film's display list into
// nodes. The words and the direction arrive as data.
import { defineComponent } from '../../component';
import type { Ctx, StudioNode } from '../../node';
import { p } from '../../props';
import { exampleFilm } from './example';
import { frameAt, type Film } from './film';
import type { Item } from './items';

const num = (v: number) => Math.round(v * 1000) / 1000;

export function nodeOf(it: Item): StudioNode {
  const attrs: Record<string, string | number> = {
    transform: `matrix(${it.m.map(num).join(' ')})`,
    ...(it.opacity < 1 ? { opacity: num(Math.max(0, it.opacity)) } : {}),
    fill: it.fill ?? 'none',
    ...(it.stroke ? { stroke: it.stroke, 'stroke-width': it.sw ?? 4,
      'stroke-linejoin': 'round', 'stroke-linecap': 'round' } : {}),
    ...(it.dash ? { 'stroke-dasharray': it.dash } : {}) };
  if (it.tag === 'path') {
    return { key: it.id, tag: 'path', attrs: { ...attrs, d: it.d ?? '' } };
  }
  if (it.tag === 'image') {
    const w = it.local[1]![0] - it.local[0]![0];
    const h = it.local[2]![1] - it.local[1]![1];
    return { key: it.id, tag: 'image' as StudioNode['tag'], attrs: {
      ...attrs, href: it.src ?? '', x: -w / 2, y: -h / 2, width: w,
      height: h } };
  }
  return { key: it.id, tag: 'text' as StudioNode['tag'], text: it.text ?? '',
    attrs: { ...attrs, 'text-anchor': it.anchor ?? 'middle',
      'font-size': it.size ?? 0, 'font-family': `studio-art-${it.face}` } };
}

interface Props { plan: string }

export const nodesAt = (film: Film, f: number): StudioNode[] => [{
  key: 'art', tag: 'svg', attrs: { viewBox: '0 0 1080 1920', width: 1080,
    height: 1920 }, style: { position: 'absolute', left: 0, top: 0 },
  children: frameAt(film, f).map(nodeOf) }];

export const storyArt = defineComponent<Props>({
  meta: {
    id: 'story-art', family: 'art',
    purpose: 'A whole story drawn as one motion piece from a direction: '
      + 'a cast, a carrier, a lock, type that acts and one camera.',
    notFor: 'Footage, people, or a list of features.',
    languages: ['en'],
    example: { from: 0, to: 29,
      props: { plan: JSON.stringify(exampleFilm()) } },
  },
  props: [p.str('plan', 'The film as JSON: direction, words, wordmark.')],
  render: (pr: Props, ctx: Ctx) => nodesAt(JSON.parse(pr.plan) as Film,
    ctx.frame),
});
