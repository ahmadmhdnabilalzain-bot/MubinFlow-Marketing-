// A signature belongs to the yes it was given for. A talk opened on one
// build and ended in a yes on the next is found by a later run, killed at
// any write before the entry: the director is not asked again. USD 0.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { site } from './lib/contact-testkit.mjs';

const KILL = 'killed here';
const real = fs.renameSync;

/** `fn` killed at the `at`-th file it would put in place; the file, or
 * undefined where it was not. */
async function killedAt(at, fn) {
  let n = 0;
  let hit;
  fs.renameSync = (...a) => {
    n += 1;
    if (n === at) {
      hit = String(a[1]);
      throw new Error(KILL);
    }
    return real(...a);
  };
  try { await fn(); } catch (e) {
    if (e.message !== KILL) throw e;
  } finally { fs.renameSync = real; }
  return hit;
}

const signs = (w) => w.calls.filter((c) => c.step === 'contact-sign');
const yes = (c) => c.task.includes('(turn ');

test('killed at every write of the run that gets the yes', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.UTC(2027, 0, 1) });
  for (let at = 1; ; at += 1) {
    let muted = true;
    const w = site({ findings: [], said: { 'contact-sign': (a) => (
      a.task.includes('(turn ') ? { sign: true }
        : { sign: false, why: 'a page was missed' }) } });
    w.said['contact-word'] = () => (muted ? '' : undefined);
    await w.run();
    w.next();
    muted = false;
    t.mock.timers.tick(11 * 60_000);
    const hit = await killedAt(at, w.run);
    await w.run();
    await w.run();
    assert.ok(w.talks().some((x) => x.id.includes(':sign:')
      && x.state === 'confirmed'), `write ${at}: the talk did not end`);
    // only an answer whose own keeping was killed is asked again
    const lost = hit?.includes('contact-kept') ? 1 : 0;
    assert.ok(signs(w).filter(yes).length <= 1 + lost,
      `write ${at}: the director was asked twice for one yes`);
    assert.ok(signs(w).filter((c) => !yes(c)).length <= 1 + lost,
      `write ${at}: a fresh yes beside the talk`);
    if (!hit) break;
  }
});
