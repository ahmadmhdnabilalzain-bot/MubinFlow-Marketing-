// The reviewer before approval: one planted weak page is refused with the
// page, the point and what was seen; one as good as the references passes
// and its verdict is filed. The judge and the walks are stand-ins.
import { noAnswer } from './lib/seat-silence.mjs';
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { pageReferences, pageReviewDue, pageReviewStep }
  from './lib/page-review.mjs';
import { barFor } from './lib/sector-bar.mjs';
import fs from 'node:fs';
import { openRows } from './lib/held-rows.mjs';
import { contextFor, frames, order, run }
  from './lib/page-review-testkit.mjs';

test('software has at least three references', () => {
  assert.ok(pageReferences(barFor({ sector: 'software' }),
    { frames }).got.length >= 3);
});

test('a sector short of pictures is filled from another', () => {
  const bar = barFor({ sector: 'software' });
  const short = (row, studies) => (row === bar.row.id
    ? frames(row, studies).slice(0, 1) : frames(row, studies));
  const got = pageReferences(bar, { frames: short });
  assert.ok(got.got.length >= 3);
  assert.ok(got.missing.length > 0);
});

test('with no pictures on file it says so and asks nothing', async () => {
  const done = await pageReviewStep({ file: order(), jobNumber: 'J',
    deps: { frames: () => [], ask: () => assert.fail('asked') } });
  assert.match(done.message, /0 reference\(s\) are on file, at least 3/);
});

test('a weak page is refused: page, point and what was seen', async () => {
  const { done, filed, order: kept } = await run(order(), 3);
  assert.equal(done.ok, false);
  assert.match(done.returns[0], /^page home, \w+ \(3 against 6\): the first/);
  assert.equal(kept.visualFloor[0].outcome, 'fail');
  assert.equal(filed.length, 1);
  assert.equal(pageReviewDue(kept), true);
});

test('a page at or above every reference passes, once', async () => {
  const file = order();
  const { done, order: kept } = await run(file, 9);
  assert.deepEqual(done, { ok: true });
  assert.equal(kept.visualFloor[0].version, 'v1');
  assert.equal(kept.visualFloor[0].basis, 'bar');
  assert.equal(pageReviewDue(kept), false);
});

test('on our own site the owner looks: no review', () => {
  assert.equal(pageReviewDue({ judgeBy: 'owner', ownSite: true,
    records: [{ artifact: 'website-build', buildDir: 'b' }] }), false);
});

test('a silent reviewer: one row, no try; the page passes once it answers',
  async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2027-01-01') });
    const file = order();
    const good = contextFor(file, 9);
    const down = { ...good, deps: { ...good.deps,
      ask: async () => { throw noAnswer('seat down'); } } };
    for (let h = 0; h < 240; h += 6) {
      const got = await pageReviewStep(down);
      assert.match(got.message, /gave no answer/);
      assert.equal(openRows(file, 'C-1-J1').length, 1);
      t.mock.timers.tick(6 * 3_600_000);
    }
    assert.deepEqual(await pageReviewStep(good), { ok: true });
    assert.deepEqual(openRows(file, 'C-1-J1'), []);
    assert.equal(JSON.parse(fs.readFileSync(file)).visualFloor.length, 1);
  });
