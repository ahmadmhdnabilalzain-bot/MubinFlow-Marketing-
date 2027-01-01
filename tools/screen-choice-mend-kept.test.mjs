// A choice of views is filed before it is read: a reading that fails
// never buys the choice again (screen-choice).
import 'tsx';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chooseViews } from './lib/screen-choice.mjs';

const P = { name: 'Projects', does: 'runs building work', screens: [
  { id: 'home', bytes: Buffer.from('a') },
  { id: 'jobs', bytes: Buffer.from('b') }] };

for (const who of ['read', 'check']) {
  test(`screens: ${who} fails after the director chose again`, async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
    let disk = '{}';
    let chosen = 0;
    let fail = true;
    const ask = async (q) => {
      if (q.seat === 'choose') {
        chosen += 1;
        return { text: `{"views":["${chosen > 1 ? 'jobs' : 'home'
        }"],"why":"w"}` };
      }
      if (fail && chosen > 1 && q.seat === who) throw new Error('killed');
      if (q.seat === 'read') return { text: '{"says":"building work"}' };
      if (q.seat === 'check') {
        return { text: chosen > 1 ? '{"verdict":"right","why":"yes"}'
          : '{"verdict":"wrong","why":"no job is shown"}' };
      }
      return { text: '{"settled":true,"words":"I take these views."}' };
    };
    const run = () => {
      const held = JSON.parse(disk);
      held.save = () => { disk = JSON.stringify(held); };
      return chooseViews(P, { ask, held });
    };
    await assert.rejects(run(), /killed/);
    assert.equal(chosen, 2);
    fail = false;
    t.mock.timers.tick(3600_000);
    const got = await run();
    assert.equal(chosen, 2, 'the new choice is not bought again');
    assert.deepEqual(got.views, ['jobs']);
  });
}
