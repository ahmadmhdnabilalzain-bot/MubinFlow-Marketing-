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
