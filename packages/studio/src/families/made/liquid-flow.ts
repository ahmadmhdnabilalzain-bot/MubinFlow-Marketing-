import { defineComponent } from '../../component';
import { p } from '../../props';
import { BLENDS, LAYER_ID, LIQUID_LOOKS } from './kinds';
import { playLayer, type Play } from './play';

interface Props extends Play {
  look: string;
}

export const liquidFlow = defineComponent<Props>({
  meta: {
    id: 'liquid-flow',
    family: 'made',
    purpose: 'Moving liquid behind or over the picture: a pool of liquid '
      + 'metal, a film of oil, a lava lamp or ink drifting in water. The '
      + 'order draws the liquid with a real shader before the film is '
      + 'rendered and this plays it; it loops without a seam.',
    notFor: 'A look the list does not name; text (it draws none); a '
      + 'plate that must stay clean behind small type (lower the '
      + 'opacity or choose a blend).',
    languages: ['en', 'ar'],
    example: { from: 0, to: 59, props: { look: 'ink-marble',
      opacity: 0.8, blend: 'screen' } },
  },
  props: [
    p.oneOf('look', 'Which liquid to draw.', LIQUID_LOOKS),
    p.source('source', 'Id of the source the order made for this clip; '
      + 'leave it alone.', { def: LAYER_ID }),
    p.num('opacity', 'Strength over the picture under it, 0.1 to 1.',
      { def: 0.85, min: 0.1, max: 1 }),
    p.oneOf('blend', 'How it joins the picture: normal, screen, '
      + 'soft-light or multiply.', BLENDS, 'screen'),
  ],
  render: (pr, ctx) => playLayer(pr, ctx),
});

