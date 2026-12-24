// The recorded text edit, and the director's review of named pages.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { editedPage, editFiled } from './lib/copy-edits.mjs';
import { reviewPages, reviewBlocked, scoresIn } from './lib/copy-review.mjs';

const page = (name, english) => ({ name, en: { english, heading: 'H' } });
const edit = { page: 'B', from: 'and reels', to: '', why: 'not built' };

test('a recorded edit changes its own page only', () => {
  assert.equal(editedPage(page('B', 'posts and reels'), [edit]).en.english,
    'posts ');
  assert.equal(editedPage(page('A', 'and reels'), [edit]).en.english,
    'and reels');
});

test('an edit of filed pages whose words are not there is refused', () => {
  assert.throws(() => editFiled([page('B', 'posts')], [edit]), /and reels/);
  assert.equal(editFiled([page('B', 'x and reels')], [edit])[0].en.english,
    'x ');
});

test('every page asked about has a score, or the review fails', () => {
  const said = '## A\nSCORE: 93/100\nfine\n## B\nSCORE: 71/100\nweak';
  assert.deepEqual(scoresIn(said, ['A', 'B']).map((s) => s.score), [93, 71]);
  assert.match(scoresIn(said, ['B'])[0].reasons, /weak/);
  assert.throws(() => scoresIn(said, ['A', 'C']), /C/);
});

test('a page under 90 goes to its writer once, with the reasons',
  async () => {
    const sent = [];
    const io = { ask: async () => '## A\nSCORE: 93/100\nok\n## B\n'
      + 'SCORE: 71/100\nno proof', rewrite: async (name, why) => {
      sent.push([name, why]);
      return page(name, 'new');
    } };
    const first = await reviewPages([page('A', 'a'), page('B', 'b')], {}, io);
    assert.deepEqual(sent.map((s) => s[0]), ['B']);
    assert.match(sent[0][1], /no proof/);
    assert.deepEqual(first.record.scores, { A: 93, B: 71 });
    const again = await reviewPages(first.pages, first.record, io);
    assert.equal(sent.length, 1, 'sent back once');
    assert.deepEqual(again.record.sentBack, ['B']);
  });

test('a review the owner has not lifted is refused', () => {
  const lift = { lifted_by: 'owner', date: 'd', words: 'w', order: 'o',
    ledger: 'l', artifacts: ['website-copy'] };
  const cfg = { reviewHold: { held: true, lifts: [] } };
  assert.match(reviewBlocked(cfg, 'o'), /lift/);
  assert.match(reviewBlocked({ reviewHold: { held: true, lifts: [lift] } },
    'other'), /lift/);
});
