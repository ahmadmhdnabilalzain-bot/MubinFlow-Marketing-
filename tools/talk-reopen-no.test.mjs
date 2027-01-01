// A released talk whose side still does not confirm: its words are a
// question, the manager answers once more with the person's words before
// it, the side is asked again; still the same, the talk rests with its
// row until the next release or new words. No crash, no spin.
import 'tsx';
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadApprovals } from './lib/approvals.mjs';
import { agentsOf } from './lib/approval-gate.mjs';
import { approve } from './lib/approval-run.mjs';
import { makerOf } from './lib/approval-talks.mjs';
import { ruled, jobTalks } from './lib/had-testkit.mjs';
import { reopen } from './lib/talk-ruling.mjs';
import { resting } from './lib/talk-held.mjs';
import { LATER, settle } from './lib/talks.mjs';

const WORDS = 'Say whether you have it.';
const NO = { confirmed: false, words: 'Say it again.' };

test('a tools talk: released, still no: each side answered once, rests',
  async (tc) => {
    tc.mock.timers.enable({ apis: ['Date'], now: Date.now() });
    const talks = jobTalks();
    let answers = 0;
    const saw = [];
    const spec = { id: 'copy-review:1', channel: 'copy-review',
      opener: 'creative-director', answerer: 'copywriter',
      about: 'the heading', answer: 'the page', spent: true,
      material: () => 'the page', read: async () => LATER,
      again: async () => LATER, act: async () => LATER,
      have: async () => NO,
      rule: async (t) => { answers += 1;
        saw.push(JSON.stringify(t.turns).includes(WORDS));
        return ruled('It stands.', true); } };
    // one call of a side a pass: the next pass is once its wait is over
    const pass = async (min = 0) => {
      tc.mock.timers.tick(min * 60_000);
      await settle(talks, spec);
    };
    await pass();
    for (const n of [1, 2]) {
      assert.equal(resting(talks[0]), true);
      talks[0] = reopen(talks[0], WORDS);
      const before = answers;
      await pass();
      await pass(11);
      // both sides ask: the manager answers each once, having the words
      assert.equal(answers - before, 2, `release ${n}`);
      assert.deepEqual(saw.slice(before), [true, true]);
      // later passes buy no more: it rests
      await pass(61);
      await pass(361);
      assert.equal(answers - before, 2, `release ${n}: no spin`);
      assert.equal(resting(talks[0]), true);
    }
  });

test('an approval: released, the maker still says no: rests again',
  async (tc) => {
    tc.mock.timers.enable({ apis: ['Date'], now: Date.now() });
    const root = new URL('..', import.meta.url).pathname;
    const A = 'website-design';
    let reviews = 0;
    let rules = 0;
    const ask = async (i) => {
      if (i.kind === 'review') {
        if (!i.closing) reviews += 1;
        const ok = !i.closing && reviews > 3;
        return { verdict: ok ? 'approve' : 'return',
          reasons: [ok ? 'it holds now' : 'the story is thin'] };
      }
      if (i.kind === 'rule') {
        rules += 1;
        return { stands: false, words: 'Cut act two.' };
      }
      if (i.kind === 'have') {
        return i.seat === makerOf(A) ? NO
          : { confirmed: true, words: 'I have it.' };
      }
      return { words: 'Mended.' };
    };
    const talks = jobTalks();
    const run = () => approve({ artifact: A, matrix: loadApprovals(root),
      agents: agentsOf(root), order: 'J1', talks, ask });
    // one call of a side a pass: run again once its wait is over
    const pass = async (min) => {
      tc.mock.timers.tick(min * 60_000);
      assert.equal((await run()).status, 'held');
    };
    await pass(0);
    await pass(11);
    const at = talks.findIndex((t) => resting(t));
    assert.ok(at >= 0);
    talks[at] = reopen(talks[at], WORDS);
    const before = rules;
    await pass(0);
    await pass(11);
    assert.equal(rules - before, 1, 'one answer to the maker');
    await pass(61);
    await pass(361);
    assert.equal(rules - before, 1, 'no spin');
    assert.equal(resting(talks[at]), true);
  });
