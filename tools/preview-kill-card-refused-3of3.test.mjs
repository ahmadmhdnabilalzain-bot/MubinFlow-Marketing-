// The card preview, 'refused', killed at each write,
// part 3 of 3.
import { killTests } from './lib/preview-kill-kit.mjs';

killTests('card', ['refused'], 2, 3);
