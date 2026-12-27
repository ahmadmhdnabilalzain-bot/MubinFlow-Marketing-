// A consult ruled against the document: the maker reworks it on the whole
// ruling and the one who asked reads the changed one (the real approve()).
import { wordsOf } from './lib/refused-testkit.mjs';
import { jobTalks } from './lib/had-testkit.mjs';
import 'tsx';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matrix, ok, run, seats } from './talk-probes/approval-kit.mjs';
import { trailProblems } from './lib/approval-gate.mjs';
import { talkProblems } from './lib/talks.mjs';

const RULING = 'Cut the second line, the whole of it.';
const ROW = { kind: 'sign-off', role: 'creative-director',
  artifact: 'copy-deliverable' };
const ask2 = () => ({ verdict: 'consult', reasons: ['one doubt'],
  consult: { seat: 'copywriter', question: 'Is the tone right?' } });

async function ruledRun({ remake = true, take = true, maker = true }) {
  let doc = 'line one. line two.';
  const got = { given: [], read: [] };
  const talks = jobTalks();
  const base = seats({
    'creative-director': [ask2, ask2, ask2, ask2, ok] });
  const ask = async (i) => {
    if (i.kind === 'rule') return { stands: false, words: RULING };
    if (i.kind === 'review' && got.given.length) {
      got.read.push(doc);
      return { verdict: take ? 'approve' : 'return',
        reasons: [take ? 'It now reads well.' : 'Still two lines.'] };
    }
    // the maker says by flag that it did the ruling
    if (i.kind === 'answer' && i.ruling) {
      return { confirmed: true, words: 'Cut as ruled.' };
    }
    return base(i);
  };
  await run({ talks, ask, ...(maker ? { work: () => doc,
    rework: async (_a, why) => {
      got.given.push(...why);
      if (remake) doc = 'line one.';
    } } : {}) });
  return { ...got, talk: talks[0],
    block: trailProblems({ talks }, ROW, matrix) };
}

test('the maker gets the ruling; the asker takes the changed one',
  async () => {
    const r = await ruledRun({});
    assert.deepEqual(r.given.map(wordsOf), [RULING]);
    assert.equal(r.read[0], 'line one.');
    assert.ok(r.talk.acted);
    assert.equal(r.talk.turns.findLast((x) => x.kind === 'confirm').text,
      'It now reads well.');
    assert.deepEqual(talkProblems([r.talk]), []);
  });

const holds = (name, how) => test(name, async () => {
  const r = await ruledRun(how);
  assert.ok(!r.talk.acted);
  assert.match(r.block.join(), /ruled and not acted on/);
});

holds('a no on the changed document holds the sign-off', { take: false });
holds('an unchanged document holds the sign-off', { remake: false });
holds('with no maker to rework it the sign-off is held', { maker: false });
