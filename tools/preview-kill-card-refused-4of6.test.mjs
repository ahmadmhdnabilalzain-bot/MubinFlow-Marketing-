// The card preview, 'refused', killed at each write,
// part 4 of 6.
import { killTests } from './lib/preview-kill-kit.mjs';

killTests('card', ['refused'], 3, 6);
