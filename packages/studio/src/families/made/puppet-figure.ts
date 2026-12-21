// A character rig made for the order: the five drawn layers of the
// puppet figure (body, tail, head, arm, forearm on joints), painted in
// the colours the order gives, then handed to the puppet component to
// pose. The rig is built here from the colours, so a writer who cannot
// write rig JSON can still ask for a rigged character.
import { defineComponent } from '../../component';
import { p } from '../../props';
import { puppet } from '../puppet';
import { FIGURE, MOTIONS } from '../puppet/cases';

interface Props {
  skin: string;
  cloth: string;
  accent: string;
  motion: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

const PAINT: Record<string, 'skin' | 'cloth' | 'accent'> = {
  body: 'cloth', arm: 'cloth', head: 'skin', forearm: 'skin',
  tail: 'accent',
};

/** The rig JSON for a figure painted in these colours. */
export function rigFor(pr: Pick<Props, 'skin' | 'cloth' | 'accent'>): string {
  return JSON.stringify({ ...FIGURE, layers: FIGURE.layers.map((l) => ({
    ...l, fill: pr[PAINT[l.id] as 'skin' | 'cloth' | 'accent'] })) });
}

export const puppetFigure = defineComponent<Props>({
  meta: {
    id: 'puppet-figure',
    family: 'made',
    purpose: 'A flat character built from five layers on joints (body, '
      + 'head, arm, forearm and a cloth tail) painted in colours you '
      + 'choose: it waves, nods, and the tail swings and settles. The '
      + 'order builds the rig; you give colours and the motion.',
    notFor: 'A character the brand has not cleared; a likeness of a '
      + 'real person; lip sync; text.',
    languages: ['en', 'ar'],
    example: { from: 0, to: 71, props: { motion: 'wave-nod' } },
  },
  props: [
    p.color('skin', 'Head and forearm colour.', { def: '#c58b5c' }),
    p.color('cloth', 'Body and sleeve colour.', { def: '#f4efe6' }),
    p.color('accent', 'Tail colour, such as the brand colour.',
      { def: '#b8323c' }),
    p.oneOf('motion', 'wave, nod, wave-nod or still.', MOTIONS,
      'wave-nod'),
    p.num('x', 'Box left in the safe zone, 0 to 1.',
      { def: 0.1, min: 0, max: 1 }),
    p.num('y', 'Box top in the safe zone, 0 to 1.',
      { def: 0.05, min: 0, max: 1 }),
    p.num('w', 'Box width, share of the safe width.',
      { def: 0.8, min: 0.05, max: 1 }),
    p.num('h', 'Box height, share of the safe height.',
      { def: 0.9, min: 0.05, max: 1 }),
  ],
  render: (pr, ctx) => puppet.render({ rig: rigFor(pr), motion: pr.motion,
    x: pr.x, y: pr.y, w: pr.w, h: pr.h } as never, ctx),
  check: (pr, env) => puppet.check ? puppet.check({ rig: rigFor(pr),
    motion: pr.motion, x: pr.x, y: pr.y, w: pr.w, h: pr.h } as never,
  env) : [],
});
