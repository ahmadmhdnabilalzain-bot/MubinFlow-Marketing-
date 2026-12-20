// Named looks of the stylise steps: the cases the tests and the live
// proof run. Colours are the house ink and paper of the proof plate.
import type { FinishDef } from '../../finish';
import { halftone } from './halftone';
import { dither } from './dither';
import { posterise } from './posterise';
import { inkEdge } from './ink-edge';

export interface Look {
  id: string;
  step: FinishDef;
  props: Record<string, unknown>;
}

/** Most time one frame of a look may take on a phone-sized frame
 * (540 by 960), in milliseconds, in Node, on one core. */
export const FRAME_BUDGET_MS = 120;

export const LOOKS: readonly Look[] = [
  { id: 'halftone-newsprint', step: halftone, props: { cell: 14,
    angle: 45, mode: 'mono', ink: '#1b2a41', paper: '#f5f1e8' } },
  { id: 'halftone-colour-dots', step: halftone, props: { cell: 12,
    angle: 15, mode: 'colour', paper: '#f5f1e8' } },
  { id: 'dither-bayer-duotone', step: dither, props: { style: 'bayer4',
    levels: 2, cell: 3, mode: 'duotone', ink: '#1b2a41',
    paper: '#f5f1e8' } },
  { id: 'dither-atkinson-colour', step: dither, props: {
    style: 'atkinson', levels: 3, cell: 3, mode: 'colour' } },
  { id: 'posterise-five', step: posterise, props: { levels: 5,
    soft: 0.1, mode: 'colour' } },
  { id: 'posterise-tone-soft', step: posterise, props: { levels: 4,
    soft: 0.6, mode: 'tone' } },
  { id: 'ink-edge-line', step: inkEdge, props: { threshold: 0.12,
    width: 2, flatten: 0, ink: '#1b2a41' } },
  { id: 'ink-edge-cel', step: inkEdge, props: { threshold: 0.1,
    width: 2, flatten: 0.8, ink: '#1b2a41' } },
];
