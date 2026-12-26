// A page talk ruled "stands" and not confirmed by both holds the order with
// one row, on a passing build too; the released, confirmed talk lets it go.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pageReviewDue, pageReviewStep } from './lib/page-review.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { doorSeats } from './lib/talk-seats.mjs';
import { order, run, seats } from './lib/page-review-testkit.mjs';

const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const rows = (f) => (read(f).approvals ?? [])
  .filter((x) => x.kind === 'held');

/** A new build of the site, filed as the builder's next record. */
function rebuild(file, n) {
  const dir = path.join(path.dirname(file), `build${n}`);
  fs.mkdirSync(dir);
  fs.writeFileSync(path.join(dir, 'index.html'),
    '<h1>Run your brokerage from one place</h1>'
    + `<p>Words${'.'.repeat(n)}</p>`);
    + `<p>Words${'.'.repeat(n)}</p>`);
  const o = read(file);
  o.records.push({ artifact: 'website-build', kind: 'make',
    buildDir: `build${n}` });
  fs.writeFileSync(file, JSON.stringify(o));
}

/** Weak builds until the manager rules; neither side has confirmed. */
async function ruled() {
  const file = order();
  for (let n = 1; n <= 4; n += 1) {
    if (n > 1) rebuild(file, n);
    await run(file, 3, seats);
    if (read(file).talks.some((t) => t.ruler)) return file;
  }
  return assert.fail('never ruled');
}

test('ruled, not confirmed: a passing build does not go on', async () => {
  seats.yes = false;
  const file = await ruled();
  rebuild(file, 8);
  for (let i = 0; i < 2; i += 1) {
    const { done } = await run(file, 9, seats);
    assert.equal(done.ok, false);
    assert.match(done.message, /not confirmed/);
    assert.equal(done.returns, undefined, 'nothing sent back to rebuild');
  }
  assert.equal(rows(file).length, 1);
  seats.yes = true;
  await releaseRow(file, 'C-1-J1', { matter: rows(file)[0].matter,
    words: 'Ask again.', by: 'account-manager' }, doorSeats(seats.door));
  const { done } = await run(file, 9, seats);
  assert.deepEqual(done, { ok: true });
  assert.equal(pageReviewDue(read(file)), false);
  assert.deepEqual(rows(file), []);
});
