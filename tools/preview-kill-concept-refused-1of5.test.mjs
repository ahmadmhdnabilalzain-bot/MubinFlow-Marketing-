// The concept preview, 'refused', killed at each write,
// part 1 of 5.
import { killTests } from './lib/preview-kill-kit.mjs';

killTests('concept', ['refused'], 0, 5);
