// A `--stub` run of a live script answers from a rehearsal file and
// makes no model call. With the flag on, starting the Claude command
// at all throws, so a seat that still reached for the model would stop
// the run in words instead of spending.
import { useSpawn } from './claude-spawn.mjs';

export function guardStub(stub) {
  if (!stub) return;
  useSpawn(() => {
    throw new Error('a --stub run reached the model gateway: no model '
      + 'call may be made while --stub is on');
  });
}
