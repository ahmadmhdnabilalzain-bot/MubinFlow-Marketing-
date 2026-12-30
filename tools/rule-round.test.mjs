// One read for a whole round (5br, the cost ruling): every draft of the
// round in one call a batch, the sections cached system text and never in
// the task, a mend round rereading only what changed against the batches
// that held a finding, then one last whole read of what is final.
import './lib/order-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { mendRound } from './lib/rule-reader.mjs';
import { priceRound } from './lib/rule-price.mjs';
import { ruleAnswer } from './lib/rule-read-standin.mjs';
import { STABLE_MARK, unstable } from './lib/stable-mark.mjs';
import { ruleSeat, ruleFolder }
  from './lib/had-testkit.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const file = (name, text) => ({ path: name, sha: 'y', lines: 1, text });
const SECTIONS = [{ id: 's/rules', sha: 'x', listed: ['a.md', 'b.md'],
  files: [file('a.md', 'Rule A.'), file('b.md', 'Rule B.')] }];
const opus = (text) => ({ text, model: 'claude-opus-5-6' });
const BAD = 'marked live';

/** Finds the mark under rule a.md only, in whichever drafts hold it. */
function reader(calls) {
  return async (r) => {
    if (r.system.startsWith('Talk.')) return opus(ruleSeat(r, 'Understood.'));
    const sent = r.system.split(STABLE_MARK)[1];
    calls.push({ batch: sent.startsWith('### a.md') ? 'a' : 'b',
      task: r.task, system: r.system });
    const j = JSON.parse(ruleAnswer(r.task));
    for (const row of j.drafts ?? [j]) {
      const part = j.drafts
        ? r.task.split(`--- draft ${row.id} ---`)[1].split('--- draft')[0]
        : r.task;
      if (sent.startsWith('### a.md') && part.split('--- your')[0]
        .includes(BAD)) row.findings = [{ file: 'a.md', line: 1,
        words: BAD, why: 'a mark', fix: 'drop it' }];
    }
    return opus(JSON.stringify(j));
  };
}

const DRAFTS = [{ id: 'c1', text: 'A warm cup.' },
  { id: 'c2', text: `Ours, ${BAD}.` }, { id: 'c3', text: 'Open daily.' }];
const run = (calls, o = {}) => mendRound({ ...ruleFolder(), drafts: DRAFTS,
  sections: SECTIONS, batchChars: 20, ask: reader(calls),
  write: async (d) => d.replace(BAD, 'ready'), ...o });

test('a round is one call a batch, the sections never in the task',
  async () => {
    const calls = [];
    await run(calls);
    assert.ok(calls.length >= 2);
    const first = calls.slice(0, 2);
    assert.deepEqual(first.map((c) => c.batch), ['a', 'b']);
    for (const c of first) {
      assert.match(c.task, /draft c1[^]*draft c2[^]*draft c3/);
    }
    assert.equal(calls.length, 5);
    assert.equal(calls.filter((c) => /Rule [AB]\./.test(c.task)).length,
      0);
  });

test('a mend rereads only the changed draft against the batch that held '
  + 'the finding, then one last whole read', async () => {
  const calls = [];
  const out = await run(calls);
  // two first reads, one reread (a only), two final reads
  assert.deepEqual(calls.map((c) => c.batch), ['a', 'b', 'a', 'a', 'b']);
  assert.ok(calls.slice(2).every((c) => c.task.includes('ready')
    && !c.task.includes('A warm cup.')));
  assert.equal(out.get('c2').record.status, 'clear');
  assert.equal(out.get('c2').record.rounds, 1);
  assert.equal(out.get('c2').draft, 'Ours, ready.');
  assert.equal(out.get('c1').record.rounds, 0);
});

test('a finding the writer does not mend blocks only its draft',
  async () => {
    const out = await run([], { write: async (d) => d });
    assert.equal(out.get('c2').record.status, 'blocked');
    assert.equal(out.get('c1').record.status, 'clear');
    const [talk] = out.get('c2').record.talks;
    assert.equal(talk.state, 'confirmed');
    assert.ok(talk.turns.some((t) => t.kind === 'ruling'));
  });

test('the actions of a call are not read from the stable text', () => {
  assert.equal(unstable(`Rule read.${STABLE_MARK}post to Instagram`),
    'Rule read.');
});

test('a round of 12 cards costs under a tenth of 12 reads', () => {
  const drafts = Array.from({ length: 12 }, (_, i) =>
    ({ id: `c${i}`, text: 'x'.repeat(600) }));
  const p = priceRound({ services: 'website', drafts, root: ROOT });
  assert.equal(p.after.calls, p.batches);
  assert.equal(p.before.calls, p.batches * 12);
  assert.ok(p.after.usd * 8 < p.before.usd, `${p.after.usd}`);
});
