// The card preview, 'door-pass', killed at each write,
// part 2 of 2.
import { killTests } from './lib/preview-kill-kit.mjs';

killTests('card', ['door-pass'], 1, 2);
