// The card preview, 'pass', through the real paid door, killed at each
// write.
import { killTests } from './lib/preview-kill-kit.mjs';

killTests('card', ['door-pass']);
