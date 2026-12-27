// The recorded text edit, and the director's review of named pages.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { editedPage, editFiled } from './lib/copy-edits.mjs';
import { reviewPages, reviewBlocked, scoresIn } from './lib/copy-review.mjs';
import { had, lifting, ruled as ruling }
  from './lib/had-testkit.mjs';

/** A page's prose scored low, and what only reports on it. */
const PROSE = { x: 'style', y: 'style', '## A': 'none', '## B': 'none',
  '1: not, the page is unchanged': 'style', '1: mended': 'none' };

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

test('a page under 90 goes to its writer; again when it falls again,\n'
  + 'and the third time the manager rules', async () => {
  const sent = [];
  const ruled = [];
  const io = { ask: async () => '## A\nSCORE: 93/100\n1. ok\n## B\n'
    + 'SCORE: 71/100\n1. no proof', rewrite: async (name, why) => {
    sent.push([name, why]);
    return page(name, `version ${sent.length}`);
  }, confirm: async () => '## B\n1: mended',
  rule: async (ruler) => {
    ruled.push(ruler);
    return ruling('Keep it plain.', false);
  },
  have: async () => had('I have the ruling.') };
  let got = await reviewPages([page('A', 'a'), page('B', 'b')], {}, io);
  assert.deepEqual(got.record.scores, { A: 93, B: 71 });
  assert.match(sent[0][1], /no proof/);
  got = await reviewPages(got.pages, got.record, io);
  assert.equal(sent.length, 2, 'the new fault goes back too');
  assert.deepEqual(ruled, []);
  assert.deepEqual(got.record.sentBack, ['B', 'B']);
  got = await reviewPages(got.pages, got.record, io);
  assert.deepEqual(ruled, ['managing-director']);
  const last = got.record.talks.at(-1);
  assert.equal(last.state, 'confirmed');
  // the two sides of the ruling, and the director's yes to the new pages
  assert.equal(last.turns.filter((x) => x.kind === 'confirm').length, 3);
  assert.match(sent.at(-1)[1], /The ruling, which you follow/);
  // the ruled page is held by its ruling: no fourth talk, no new pay
  const paid = sent.length;
  for (let i = 0; i < 2; i += 1) {
    got = await reviewPages(got.pages, got.record, io);
  }
  assert.equal(got.record.talks.length, 3);
  assert.equal(sent.length, paid);
  assert.equal(ruled.length, 1);
  // another page's first fall is not already spent
  const other = await reviewPages([page('C', 'c')], got.record,
    { ...io, ask: async () => '## C\nSCORE: 71/100\n1. no proof',
      rewrite: async (name) => page(name, 'new'),
      confirm: async () => '## C\n1: mended' });
  assert.deepEqual(ruled, ['managing-director']);
  assert.equal(other.record.talks.at(-1).state, 'confirmed');
});

test('a review the owner has not lifted is refused', () => {
  const lift = { lifted_by: 'owner', date: 'd', words: 'w', order: 'o',
    ledger: 'l', artifacts: ['website-copy'] };
  const cfg = { reviewHold: { held: true, lifts: [] } };
  assert.match(reviewBlocked(cfg, 'o'), /lift/);
  assert.match(reviewBlocked({ reviewHold: { held: true, lifts: [lift] } },
    'other'), /lift/);
});

test('a refused rewrite is recorded and the other pages still go',
  async () => {
    const saved = [];
    const got = await reviewPages([page('A', 'a'), page('B', 'b')], {}, {
      ask: async () => '## A\nSCORE: 50/100\n1. x\n## B\nSCORE: 60/100\n1. y',
      confirm: async (pages) => pages.map((p) => `## ${p.name}\n1: ${
        p.name === 'A' ? 'not, the page is unchanged' : 'mended'}`).join('\n'),
      rule: async (_who, task) => lifting(task, PROSE)
        ?? ruling('The page stands until its facts are filed.'),
      have: async () => had('I have the ruling.'),
      rewrite: async (name) => {
        if (name === 'A') throw new Error('still wrong after 2 repairs');
        return page(name, 'new');
      }, save: (record) => saved.push(structuredClone(record)) });
    assert.equal(got.pages[0].en.english, 'a');
    assert.equal(got.pages[1].en.english, 'new');
    assert.match(got.record.refused.A, /still wrong/);
    assert.deepEqual(saved[0].scores, { A: 50, B: 60 }, 'saved first');
    assert.equal(got.record.talks[0].state, 'confirmed');
  });

test('any other failure of the writer stops the run', async () => {
  await assert.rejects(reviewPages([page('A', 'a')], {}, {
    ask: async () => '## A\nSCORE: 50/100\n1. x',
    rewrite: async () => { throw new Error('gateway down'); } }),
  /gateway down/);
});

test('an edit already applied is not asked for its words again', () => {
  const done = { ...edit, applied: '2026-12-24' };
  assert.equal(editFiled([page('B', 'rewritten')], [done])[0].en.english,
    'rewritten');
});
