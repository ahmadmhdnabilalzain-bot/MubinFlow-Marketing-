// A source rewritten on a ruling is read, never written again, where
// its asker is silent or the run stops (hand-over, talk-rework).
import 'tsx';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sourceRemake } from './lib/site-used-remake.mjs';
import { jobTalks, ruled, had } from './lib/had-testkit.mjs';
import { atHome } from './lib/talk-home.mjs';
import { settle } from './lib/talks.mjs';

const OLD = 'The menu is hidden.';

for (const [name, noes, how] of [['killed', 0, 'kill'],
  ['silent', 0, 'silent'], ['killed', 1, 'kill']]) {
  test(`hand-over: ${name} asker after ${noes} no`, async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
    let made = 0;
    let checks = 0;
    let fail = true;
    let disk = JSON.stringify(jobTalks());
    let atCheck;
    const say = async (role, step) => {
      if (step === 'used-remake') {
        made += 1;
        return JSON.stringify({ kind: 'document',
          document: `The menu is on page ${made}.` });
      }
      checks += 1;
      if (checks <= noes) return '{"settled":false,"words":"Not yet."}';
      if (fail && how === 'silent') return '';
      if (fail) {
        atCheck = disk;
        throw new Error('process killed');
      }
      return '{"settled":true,"words":"It is there."}';
    };
    const run = async () => {
      const talks = JSON.parse(disk);
      const save = async () => { disk = JSON.stringify(talks); };
      const order = { talks };
      atHome(talks, { on: order, job: 'J1' });
      const ctx = { order, save, jobNumber: 'J1' };
      const source = { artifact: 'research-note', maker: 'web-developer',
        text: OLD, at: 'research-note@1' };
      await settle(talks, { id: 'hand-over/research-note@1>copywriter',
        channel: 'hand-over', opener: 'copywriter', save,
        answerer: 'web-developer', about: 'no menu', material: () => OLD,
        event: 'answerer', answer: 'It is there.',
        read: async () => ({ settled: false, words: 'Not there.' }),
        again: async () => 'Still there.',
        rule: async () => ruled('Name the menu.', false),
        have: async () => had('I have it.'),
        act: sourceRemake(ctx, 'copywriter', source, say) });
    };
    await run().catch((e) => e);
    const first = made;
    if (how === 'kill') disk = atCheck;
    fail = false;
    for (const h of [1, 7, 30]) {
      t.mock.timers.tick(h * 3600_000);
      await run().catch((e) => e);
    }
    const end = JSON.parse(disk).at(-1);
    assert.equal(made, first);
    assert.ok(end.acted, 'the filed version is read');
  });
}
