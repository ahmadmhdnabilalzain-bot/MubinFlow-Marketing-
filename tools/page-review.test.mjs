// The reviewer before approval: one planted weak page is refused with the
// page, the point and what was seen; one as good as the references passes
// and its verdict is filed. The judge and the walks are stand-ins.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { pageReferences, pageReviewDue, pageReviewStep }
  from './lib/page-review.mjs';
import { barFor } from './lib/sector-bar.mjs';
import { frames, order, run } from './lib/page-review-testkit.mjs';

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
