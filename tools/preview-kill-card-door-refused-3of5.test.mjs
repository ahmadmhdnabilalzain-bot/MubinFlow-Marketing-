// The card preview, 'door-refused', killed at each write,
// part 3 of 5.
import { killTests } from './lib/preview-kill-kit.mjs';

killTests('card', ['door-refused'], 2, 5);
