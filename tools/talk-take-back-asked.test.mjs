// The manager is really asked the take-back: what a road builds for the
// seat holds no question, so the model door adds it, with the reply shape
// (LEDGER 5dp). The real door runs; the Claude command is a stand-in.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { claudeAsk } from './lib/claude-ask.mjs';
import { useSpawn } from './lib/claude-spawn.mjs';
import { had, ruled, tookIt, jobTalks }
  from './lib/had-testkit.mjs';
import { fakeCommand } from './lib/open-talk-testkit.mjs';
import { settle } from './lib/talks.mjs';
import { writeCap, withUsage } from './lib/usage.mjs';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'take-back-'));
process.env.MF_SPEND_ROOT ??= path.join(root, 'spend');
writeCap(path.join(root, 'internal', 'INT-back'), 100);

/** One talk whose manager's prompt is built from the turns alone, as
 * most roads build it. `reply(task)`: what the manager's command says. */
async function talk(reply) {
  const seen = [];
  const talks = jobTalks();
  let asked = 0;
  useSpawn(fakeCommand((c) => reply(c.task), seen, 'account-manager'));
  try {
    await withUsage({ job: 'INT-back', root, step: 'talk',
      role: 'managing-director', service: 'social-content' }, () => settle(
      talks, { id: 'x/1', channel: 'direction', opener: 'copywriter',
        answerer: 'creative-director', about: 'Usable?', answer: 'Draft.',
        again: async () => 'Still.', act: async () => 'Done.',
        read: async () => ({ settled: false, words: 'No hour.' }),
        material: () => 'the draft',
        rule: async (t) => (await claudeAsk({ model: 'claude-sonnet-5-6',
          system: 'You rule.', channel: 'direction', step: 'talk',
          task: `Rule on it.\n${JSON.stringify(t.turns)}` })).text,
        have: async () => (asked++ ? had('I have it.')
          : '{"confirmed":false,"words":"Which hour?"}') }));
  } finally { useSpawn(null); }
  return { t: talks[0], seen };
}

const rulings = (answers) => () => answers.shift();

test('the take-back question and its shape reach the manager\'s seat',
  async () => {
    const { t, seen } = await talk(rulings([ruled('Say the hour.', false),
      ruled('It stands.', true), tookIt('I take it back.')]));
    const { task } = seen.at(-1);
    for (const part of ['the question now put to you', 'Which hour?',
      'It stands.', '"takeBack": true or false',
      'work has not changed since you ruled']) {
      assert.ok(task.includes(part), part);
    }
    assert.ok(!seen[0].task.includes('takeBack'), 'the plain ruling');
    assert.equal(t.stands, true);
  });

test('a reply in the plain shape keeps the decision, it is not silence',
  async () => {
    const { t } = await talk(rulings([ruled('Say the hour.', false),
      ruled('It stands.', true), ruled('No, I keep it.', false)]));
    assert.equal(t.stands, false);
    assert.equal(t.state, 'confirmed');
  });
