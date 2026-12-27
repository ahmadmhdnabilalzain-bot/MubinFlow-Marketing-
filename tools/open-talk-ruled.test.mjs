// A ruling in an open talk goes out like every other (LEDGER 5dp): on the
// ruling model, with the client's brief and words and the work. The real
// `claudeAsk` runs; only the Claude command is a stand-in.
import test from 'node:test';
import assert from 'node:assert/strict';
import { openTalkWorld } from './lib/open-talk-testkit.mjs';
import { had, ruled } from './lib/had-testkit.mjs';

const ask = JSON.stringify({ ask: { to: 'web-developer', refuses: false,
  question: 'How long may it be?' } });

test('an open talk\'s ruling carries the brief, the client\'s words and '
  + 'the work', async () => {
  const w = openTalkWorld();
  await w.run((c) => {
    if (c.task.includes('You are above both')) {
      return ruled('Keep it under forty.', true);
    }
    // both sides are asked to confirm: a talk left unconfirmed holds
    if (c.task.includes('you do not refuse it')) return had('I have it.');
    if (c.agent === 'web-developer') return 'Forty characters.';
    // never settled until the manager has ruled
    return w.seen.some((x) => x.task.includes('You are above both'))
      ? 'Built for Ajman.' : ask;
  });
  const rulings = w.seen.filter((c) => c.task.includes('You are above both'));
  assert.equal(rulings.length, 1);
  const [{ task, model }] = rulings;
  assert.equal(model, 'claude-opus-5-6');
  assert.match(task, /--- the client's brief ---/);
  assert.match(task, /--- the client's own words ---/);
  assert.match(task, /The answer so far: Forty characters\./);
  // no other call of the talk is moved or given the case
  for (const c of w.seen.filter((x) => x !== rulings[0])) {
    assert.notEqual(c.model, 'claude-opus-5-6', c.task);
    assert.equal(c.task.includes('the client\'s brief ---'), false);
  }
});
