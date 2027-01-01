// What the engine refuses is no answer: the manager's words that only say
// the question back are counted, go back with their why, and the talk goes
// on by the clock. It never waits for ever on a call filed as answered.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import * as r from '../packages/engine/src/marketing/index.ts';
import { LATER, settle } from './lib/talks.mjs';
import { pointed } from './lib/points-testkit.mjs';
import { ruled as word } from './lib/had-testkit.mjs';
import { walk } from './talk-silences-testkit.mjs';
import { atHome, fromList } from './lib/talk-home.mjs';

const T0 = Date.parse('2027-01-01T09:00:00Z');
const iso = (min) => new Date(T0 + min * 60_000).toISOString();
const ok = (m) => { assert.ok(m.ok, m.why); return m.talk; };
const Q = 'Which red is meant?';

function ruledTalk() {
  const t = r.marketingTalkForced(r.marketingTalkOpen({ id: 'o1:piece',
    client: 'demo', channel: 'consult', opener: 'quality-reviewer',
    to: 'generation-specialist', question: 'Too cold.' }, iso(0)));
  return ok(r.marketingTalkRule(t, t.ruler, 'Warm it.', iso(0), true));
}

test('words that say the question back are asked again, never stuck',
  async (t) => {
    const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ref-')),
      'order.json');
    fs.writeFileSync(file, '{"jobNumber":"o1","approvals":[]}');
    const talks = [ruledTalk()];
    atHome(talks, { rows: file, job: 'o1' });
    fromList(talks, talks[0]);
    const seen = [];
    t.mock.timers.enable({ apis: ['Date'], now: T0 });
    for (const min of [0, 11, 80, 500, 1300, 2100, 3000]) {
      t.mock.timers.setTime(T0 + min * 60_000);
      await settle(talks, { id: talks[0].id, channel: 'consult',
        opener: 'quality-reviewer', answerer: 'generation-specialist',
        material: () => 'The piece.', about: 'Too cold.',
        again: async () => LATER, read: async () => LATER,
        // the first answer to the question says it back, then a real one
        rule: async (shown) => {
          seen.push(shown);
          return pointed('ruling', { stands: true,
            words: seen.length === 1 ? Q : 'The warm red of the sign.' });
        },
        have: async (who, x) => pointed('receipt',
          x.answer.includes('warm red')
            ? { confirmed: true, words: 'I have it.' }
            : { confirmed: false, words: Q }),
        save: () => {} }, () => iso(min)).catch((e) => {
        assert.fail(`${min}: ${e.message}`);
      });
    }
    assert.ok(seen.length >= 2, `manager asked ${seen.length} time(s)`);
    assert.equal(talks[0].state, 'confirmed',
      JSON.stringify(talks[0].turns));
  });

test('the same after the asker\'s noes: counted, told why, asked again',
  async (t) => {
    const told = [];
    const w = walk(t, () => 'no', 'Keep it warm.', true, (n, shown) => {
      told.push(shown.turns.findLast((x) => x.reply !== undefined)?.text);
      return word(n === 1 ? 'Too cold.' : 'Keep it warmer.', false);
    });
    for (const min of [0, 11, 80, 500, 900, 1700]) await w.run(min);
    assert.ok(w.seen.manager >= 2, `manager asked ${w.seen.manager}`);
    assert.match(told[1] ?? '', /a ruling says something/);
    const ends = w.talk().calls.filter((c) => c.by === w.talk().ruler);
    // the first is the opening ruling
    assert.equal(ends[1].end, 'silent', JSON.stringify(ends));
    assert.ok(w.seen.made > 2, 'work goes on on the real ruling');
  });

test('a confirmation with no word in it is no answer, and is asked again',
  async (t) => {
    const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ref-')),
      'order.json');
    fs.writeFileSync(file, '{"jobNumber":"o1","approvals":[]}');
    const talks = [ruledTalk()];
    atHome(talks, { rows: file, job: 'o1' });
    fromList(talks, talks[0]);
    let n = 0;
    t.mock.timers.enable({ apis: ['Date'], now: T0 });
    for (const min of [0, 11, 80, 500]) {
      t.mock.timers.setTime(T0 + min * 60_000);
      await settle(talks, { id: talks[0].id, channel: 'consult',
        opener: 'quality-reviewer', answerer: 'generation-specialist',
        material: () => 'The piece.', about: 'Too cold.',
        again: async () => LATER, read: async () => LATER,
        rule: async () => LATER,
        have: async () => pointed('receipt',
          { confirmed: true, words: (n += 1) === 1 ? '...' : 'I have it.' }),
        save: () => {} }, () => iso(min)).catch((e) => {
        assert.fail(`${min}: ${e.message}`);
      });
    }
    assert.equal(talks[0].state, 'confirmed',
      JSON.stringify(talks[0].turns));
  });
