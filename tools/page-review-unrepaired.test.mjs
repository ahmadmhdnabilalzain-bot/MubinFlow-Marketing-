// A ruled page that nobody has repaired waits for its maker: the same
// bytes are not judged again and open no second talk. The builder is
// still handed the ruling, so the repair starts from this very step.
import 'tsx';
import test from 'node:test';
import assert from 'node:assert/strict';
import { world } from './talk-probes/page-review.mjs';

for (const stands of [false, true]) {
  test(`ruled stands ${stands}: the same build is not judged again`,
    async () => {
      const w = world({ stands });
      for (let n = 0; n < 3; n += 1) {
        await w.run(3);
        await w.build();
      }
      await w.run(3);
      const talks = () => w.read().talks.length;
      const judged = () => w.calls.filter((c) => c === 'score').length;
      const had = [talks(), judged()];
      for (let n = 0; n < 2; n += 1) {
        const got = await w.run(3);
        assert.equal(got.ok, false);
        assert.match(got.returns[0], /^ruling: /);
      }
      assert.deepEqual([talks(), judged()], had);
    });
}

for (const stands of [false, true]) {
  test(`ruled stands ${stands}: a builder that changes nothing ends on one`
    + ' row', async () => {
    const w = world({ stands });
    for (let n = 0; n < 3; n += 1) {
      await w.run(3);
      await w.build();
    }
    await w.run(3);
    const talks = () => w.read().talks.length;
    const judged = () => w.calls.filter((c) => c === 'score').length;
    const had = [talks(), judged()];
    w.idle.on = true;
    const bought = [];
    for (let n = 0; n < 6; n += 1) {
      const got = await w.back();
      console.error('DBG', stands, n, w.builds.length, talks(), judged(),
        JSON.stringify((w.read().approvals ?? []).map((r) => r.matter)),
        JSON.stringify(got).slice(0, 80));
      bought.push(w.builds.length);
    }
    assert.deepEqual([talks(), judged()], had);
    assert.equal(bought[5], bought[3], 'no endless hand-back');
    assert.equal(w.read().approvals.length, 1);
  });
}
