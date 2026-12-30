// One run at a time buys one ask (paid-answers.mjs).
import path from 'node:path';
import { heldError, heldRow } from './held-row.mjs';
import { lockRun, unlockRun } from './run-lock.mjs';

/** The longest a provider is given: a run waits this long for another. */
const WAIT_LIMIT = 600_000;

/** One run at a time on one ask, so that two never both pay: the second
 * waits, then reads the kept answer. A holder that died is taken over; one
 * that never ends leaves the ask for later. Returns the release. */
export async function alone(dir, print, c) {
  const file = path.join(dir, 'answers', `${print}.lock`);
  const until = Date.now() + WAIT_LIMIT;
  while (!lockRun(file)) {
    if (Date.now() >= until) {
      throw heldError(heldRow({ order: c.job, matter: `answer ${c.step}`,
        seat: c.role, at: new Date().toISOString(),
        why: 'another run is still buying this answer' }));
    }
    await new Promise((ok) => setTimeout(ok, 1000));
  }
  return () => unlockRun(file);
}
