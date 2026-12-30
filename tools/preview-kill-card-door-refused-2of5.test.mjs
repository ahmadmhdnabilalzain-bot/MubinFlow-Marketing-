// The card preview, 'door-refused', killed at each write,
// part 2 of 5.
import { killTests } from './lib/preview-kill-kit.mjs';

killTests('card', ['door-refused'], 1, 5);
