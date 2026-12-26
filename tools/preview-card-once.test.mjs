// The card preview killed at each file write (preview-kill-kit.mjs).
import { killTests } from './lib/preview-kill-kit.mjs';

killTests('card', ['pass', 'refused', 'silent-talk', 'lost',
  'lost-first']);
