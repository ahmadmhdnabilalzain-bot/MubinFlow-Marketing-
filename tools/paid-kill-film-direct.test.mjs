// A kill at every write: the film-direct road.
import { killCases, twoAtOnce } from './lib/paid-kill-testkit.mjs';

killCases('film-direct');
twoAtOnce();
