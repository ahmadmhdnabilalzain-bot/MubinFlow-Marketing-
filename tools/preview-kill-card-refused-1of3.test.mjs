// The card preview, 'refused', killed at each write,
// part 1 of 3.
import { killTests } from './lib/preview-kill-kit.mjs';

killTests('card', ['refused'], 0, 3);
