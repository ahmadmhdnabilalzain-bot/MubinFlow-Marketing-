// The concept preview killed at each file write (preview-kill-kit.mjs).
import { killTests } from './lib/preview-kill-kit.mjs';

killTests('concept', ['pass', 'refused', 'silent-talk']);
