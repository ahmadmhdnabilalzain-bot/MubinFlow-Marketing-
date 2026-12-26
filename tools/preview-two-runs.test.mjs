// Two processes on one piece at once: the second buys nothing and says the
// work is in progress; together they never pass two paid pictures, and a
// lock left by a run that died is taken over. Stand-ins only.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { count, out, rows, run, tmp } from './lib/preview-kill-kit.mjs';

for (const kind of ['concept', 'card']) {
  test(`${kind}: two runs at once`, async () => {
    process.env.SLOW_MS = '1500';
    const dir = tmp();
    const both = await Promise.all([run(kind, dir, 'refused'),
      run(kind, dir, 'refused')]);
    delete process.env.SLOW_MS;
    for (const r of both) assert.equal(r.status, 0, r.err);
    assert.ok(count(dir).image <= 2, JSON.stringify(count(dir)));
    await run(kind, dir, 'refused');
    assert.equal(count(dir).image, 2, JSON.stringify(count(dir)));
    assert.equal(out(dir).outcome, 'held');
    assert.equal(rows(dir).length, 1, JSON.stringify(rows(dir)));
  });
}

// on a first run too, with no release behind it: one send, never two
for (const kind of ['concept', 'card']) {
  test(`${kind}: two first runs at once buy one picture`, async () => {
    process.env.SLOW_MS = '300';
    for (let n = 0; n < 4; n += 1) {
      const dir = tmp();
      const both = await Promise.all([run(kind, dir, 'pass'),
        run(kind, dir, 'pass')]);
      for (const r of both) assert.equal(r.status, 0, r.err);
      assert.equal(count(dir).image, 1, JSON.stringify(count(dir)));
    }
    delete process.env.SLOW_MS;
  });
}
