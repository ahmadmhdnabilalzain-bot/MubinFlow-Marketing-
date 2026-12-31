// A released talk whose side still does not confirm: its words are a
// question, the manager answers, the side is asked once more; still no
// holds the talk again. No crash.
import 'tsx';
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadApprovals } from './lib/approvals.mjs';
import { agentsOf } from './lib/approval-gate.mjs';
import { approve } from './lib/approval-run.mjs';
import { makerOf } from './lib/approval-talks.mjs';
import { ruled, jobTalks } from './lib/had-testkit.mjs';
import { held, reopen } from './lib/talk-ruling.mjs';
import { LATER, settle } from './lib/talks.mjs';

const WORDS = 'Say whether you have it.';
const NO = { confirmed: false, words: 'Say it again.' };

test('a tools talk: released, still no: each side answered once, held',
  async () => {
    const talks = jobTalks();
    let answers = 0;
    const spec = { id: 'copy-review:1', channel: 'copy-review',
      opener: 'creative-director', answerer: 'copywriter',
      about: 'the heading', answer: 'the page', spent: true,
      material: () => 'the page', read: async () => LATER,
      again: async () => LATER, act: async () => LATER,
      have: async () => NO,
      rule: async () => { answers += 1;
        return ruled('It stands.', true); } };
    await settle(talks, spec);
    for (const n of [1, 2]) {
      assert.equal(held(talks[0]), true);
      talks[0] = reopen(talks[0], WORDS);
      const before = answers;
      await settle(talks, spec);
      // both sides ask: the manager answers each once
      assert.equal(answers - before, 2, `release ${n}`);
      assert.equal(held(talks[0]), true);
    }
  });

test('an approval: released, the maker still says no: held again',
  async () => {
    const root = new URL('..', import.meta.url).pathname;
    const A = 'website-design';
    let reviews = 0;
    const ask = async (i) => {
      if (i.kind === 'review') {
        if (!i.closing) reviews += 1;
        const ok = !i.closing && reviews > 3;
        return { verdict: ok ? 'approve' : 'return',
          reasons: [ok ? 'it holds now' : 'the story is thin'] };
      }
      if (i.kind === 'rule') return { stands: false, words: 'Cut act two.' };
      if (i.kind === 'have') {
        return i.seat === makerOf(A) ? NO
          : { confirmed: true, words: 'I have it.' };
      }
      return { words: 'Mended.' };
    };
    const talks = jobTalks();
    const run = () => approve({ artifact: A, matrix: loadApprovals(root),
      agents: agentsOf(root), order: 'J1', talks, ask });
    assert.equal((await run()).status, 'held');
    const at = talks.findIndex((t) => held(t));
    assert.ok(at >= 0);
    talks[at] = reopen(talks[at], WORDS);
    assert.equal((await run()).status, 'held');
    assert.equal(held(talks[at]), true);
  });
