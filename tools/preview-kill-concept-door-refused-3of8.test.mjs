// The concept preview, 'door-refused', killed at each write,
// part 3 of 8.
import { killTests } from './lib/preview-kill-kit.mjs';

killTests('concept', ['door-refused'], 2, 8);
