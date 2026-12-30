// The card preview, 'refused', killed at each write,
// part 5 of 6.
import { killTests } from './lib/preview-kill-kit.mjs';

killTests('card', ['refused'], 4, 6);
