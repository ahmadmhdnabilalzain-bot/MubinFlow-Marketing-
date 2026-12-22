// The room behind the cast: a few large dim shapes far from the camera,
// which its depth of field throws out of focus.
import { defineComponent } from '../../component';
import type { StudioNode } from '../../node';
import { p } from '../../props';

const SPOTS = [[120, 380, 260], [980, 760, 190], [200, 1460, 320],
  [900, 1740, 240]] as const;

export const roomNodes = (colours: string[], f: number): StudioNode[] => [{
  key: 'room', tag: 'svg', attrs: { viewBox: '0 0 1080 1920', width: 1080,
    height: 1920 }, style: { position: 'absolute', left: 0, top: 0 },
  children: SPOTS.map(([x, y, r], i): StudioNode => ({ key: `spot${i}`,
    tag: 'circle', attrs: { r, cx: x + Math.sin(f / 80 + i * 2) * 30,
      cy: y + Math.cos(f / 95 + i) * 24, opacity: 0.07,
      fill: colours[i % colours.length] ?? '#f4f6f8' } })) }];

export const storyRoom = defineComponent<{ colours: string }>({
  meta: {
    id: 'story-room', family: 'art',
    purpose: 'Large dim shapes of the cast’s colours, far behind it.',
    notFor: 'Anything to be read.',
    languages: ['en'],
    example: { from: 0, to: 29, props: { colours: '#2fd3b0' } },
  },
  props: [p.str('colours', 'Hex colours, comma separated.')],
  render: (pr, ctx) => roomNodes(pr.colours.split(','), ctx.frame),
});
