// The card preview, 'refused', killed at each write,
// part 2 of 6.
import { killTests } from './lib/preview-kill-kit.mjs';

killTests('card', ['refused'], 1, 6);
