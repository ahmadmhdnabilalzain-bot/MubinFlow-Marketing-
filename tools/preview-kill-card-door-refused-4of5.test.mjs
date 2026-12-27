// The card preview, 'door-refused', killed at each write,
// part 4 of 5.
import { killTests } from './lib/preview-kill-kit.mjs';

killTests('card', ['door-refused'], 3, 5);
