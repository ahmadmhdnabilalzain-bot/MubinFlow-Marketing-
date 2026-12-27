// The concept preview, 'pass', killed at each write,
// part 2 of 2.
import { killTests } from './lib/preview-kill-kit.mjs';

killTests('concept', ['pass'], 1, 2);
