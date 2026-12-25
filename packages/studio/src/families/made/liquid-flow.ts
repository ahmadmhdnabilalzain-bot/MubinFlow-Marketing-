import { defineComponent } from '../../component';
import { p } from '../../props';
import { BLENDS, LAYER_ID } from './kinds';
import { playLayer, type Play } from './play';

interface Props extends Play {
  file: string;
}

export const liquidFlow = defineComponent<Props>({
  meta: {
    id: 'liquid-flow',
    family: 'made',
    purpose: 'Moving liquid behind or over the picture, played from a '
      + 'clip the order holds: a supplied film, a Blender render or a '
      + 'generated plate. Liquid is never drawn by code, so without that '
      + 'clip it is refused.',
    notFor: 'An order with no liquid clip of its own; text (it draws '
      + 'none); a plate that must stay clean behind small type (lower the '
      + 'opacity or choose a blend).',
    languages: ['en', 'ar'],
    example: { from: 0, to: 59, props: { file: 'ink-plate',
      opacity: 0.8, blend: 'screen' } },
  },
  props: [
    p.str('file', 'The id of the order\'s liquid clip: supplied, a '
      + 'Blender render or a generated plate.'),
    p.source('source', 'Id of the source the order made for this clip; '
      + 'leave it alone.', { def: LAYER_ID }),
    p.num('opacity', 'Strength over the picture under it, 0.1 to 1.',
      { def: 0.85, min: 0.1, max: 1 }),
    p.oneOf('blend', 'How it joins the picture: normal, screen, '
      + 'soft-light or multiply.', BLENDS, 'screen'),
  ],
  render: (pr, ctx) => playLayer(pr, ctx),
});

