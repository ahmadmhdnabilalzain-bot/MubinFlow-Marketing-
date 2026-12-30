// make-judge: a ruling against two paid takes ends only on a new take that
// carries the change and that the judge itself was handed and passed.
import 'tsx';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MARK, walk } from './talk-probes/make-judge-take.mjs';

process.env.TALK_CLOCK = '1';
const held = (got) => got.rows.map((r) => [r.to, r.matter]);

test('the change made and passed delivers the new take', async () => {
  const got = await walk('fresh');
  assert.equal(got.before.takes, 2);
  assert.deepEqual(got.before.rows.map((r) => r.to), ['account-manager']);
  assert.ok(got.told > 0, 'the maker got the words of the ruling');
  assert.equal(got.takes.length, 3, 'a release buys one more take');
  assert.ok(got.takes[2].includes(MARK), 'the new take carries it');
  assert.equal(got.judged.at(-1), true, 'the judge was handed that take');
  assert.equal(got.second, 'delivered');
  assert.deepEqual(held(got), []);
});

test('the same take over again is not acted: held with its row',
  async () => {
    const got = await walk('old');
    assert.equal(got.before.takes, 2);
    assert.equal(got.takes.length, 3, 'a release buys one more take');
    assert.equal(got.takes[2], got.takes[1], 'the take came over again');
    assert.ok(!got.judged.includes(true), 'no take was passed');
    assert.notEqual(got.second, 'delivered');
    assert.deepEqual(held(got), [['account-manager', 'job-1/made']]);
  });

test('the same release read twice buys one take', async () => {
  const got = await walk('old', { releases: 2 });
  assert.equal(got.takes.length, 3);
});

test('two runs at once after a release buy one take', async () => {
  const got = await walk('old', { runs: 2 });
  assert.equal(got.takes.length, 3);
});

for (const mode of ['old', 'other']) {
  test(`each later release buys one more take, never two (${mode})`,
    async () => {
      assert.equal((await walk(mode, { more: 1 })).takes.length, 4);
      const got = await walk(mode, { releases: 2, more: 2 });
      assert.equal(got.takes.length, 5);
      assert.deepEqual(held(got), [['account-manager', 'job-1/made']]);
    });
}
