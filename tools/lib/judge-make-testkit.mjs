// The made-thing judge's scripted run (talk-probes/make-judge.mjs) pays
// for nothing. Only tests and their kits open the pre-make gate (4tr), so
// its unpaused job comes from here.
import { job } from './gen-loop-testkit.mjs';
import { openGate } from './pre-make.mjs';

export const pictureJob = () => job({ kind: 'picture', madeBy: 'gateway',
  premakeConfig: openGate() });
