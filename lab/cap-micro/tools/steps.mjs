// Per-page scripted states. Each step takes (page, ctx).
import { PAGE1 } from './steps-controls.mjs';
import { PAGE2 } from './steps-transitions.mjs';
import { PAGE3 } from './steps-timing.mjs';
import { REDUCED, FILM } from './steps-extra.mjs';

export const STEPS = { controls: PAGE1, transitions: PAGE2, timing: PAGE3,
  reduced: REDUCED, film: FILM };
