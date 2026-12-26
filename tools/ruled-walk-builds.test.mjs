// The walk to `acted` for the build road's kinds: the maker changes the
// work only where told the ruling, and the judge passes only work it is
// handed that carries the change (tools/talk-probes/plant.mjs).
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { planted } from './lib/talk-rows.mjs';

/** The row's run under `mode`; `judge`: 'no' passes nothing. */
async function walk(id, mode, judge = '') {
  process.env.WALK_JUDGE = judge;
  try {
    return await planted(id, mode);
  } finally {
    delete process.env.WALK_JUDGE;
  }
}

for (const id of ['build-compare', 'cards-drop', 'cards-review']) {
  test(`${id}: the ruled work is seen changed, acted, and no row is left`,
    async () => {
      const run = await walk(id, 'fresh');
      assert.equal(run.error, undefined);
      assert.ok(run.talk.acted, 'not acted');
      assert.deepEqual(run.left, []);
    });
  test(`${id}: the same work as before is never acted`, async () => {
    const run = await walk(id, 'old');
    assert.equal(run.talk.acted, undefined);
  });
}

// cards-drop has no new work to refuse: the drop's return is the act
for (const id of ['build-compare', 'cards-review']) {
  test(`${id}: a change the judge does not pass is not acted`, async () => {
    const run = await walk(id, 'fresh', 'no');
    assert.equal(run.talk.acted, undefined);
  });
}
