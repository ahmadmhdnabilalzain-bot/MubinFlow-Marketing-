// The card preview, 'lost', killed at each write,
// part 1 of 2.
import { killTests } from './lib/preview-kill-kit.mjs';

killTests('card', ['lost'], 0, 2);
