// One place for the numbers a designer tunes. Nothing else in the
// project hard-codes a depth, a colour or a copy string.
import type { Locale } from './types';

export interface DepthStop {
  id: string;
  /** Scroll progress 0..1 at which this stop is centred. */
  at: number;
  /** Camera position on the rail at this stop. */
  camera: [number, number, number];
  /** Point the camera looks at at this stop. */
  aim: [number, number, number];
}

/** Sections are declared here, as depth stops along Z. */
export const STOPS: DepthStop[] = [
  { id: 'arrive', at: 0, camera: [0, 0, 9], aim: [0, 0, 0] },
  { id: 'pass', at: 0.5, camera: [1.4, 0.6, -14], aim: [0, 0, -24] },
  { id: 'land', at: 1, camera: [-0.6, 0, -29], aim: [0, 0, -40] },
];

/** Page height in viewport heights per stop gap. */
export const SCROLL_SCREENS = 6;

export const PALETTE = {
  ink: '#07080b',
  glow: '#9fd8ff',
  warm: '#ffb48a',
  tint: '#ff7a5c',
} as const;

export const FRAGMENT_COUNT = { low: 40, medium: 90, high: 160 } as const;
export const DEFAULT_LOCALE: Locale = 'en';
