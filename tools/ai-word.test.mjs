// LEDGER 4yb: "smart" leads; "AI" only in context, never the emphasis.
import test from 'node:test';
import assert from 'node:assert/strict';
import { aiFaults, aiOffences } from './lib/ai-word.mjs';
import { factProblems } from './lib/concept-facts.mjs';
import { directionFaults } from './lib/concept-wire.mjs';

test('4yb: AI in a headline or idea is refused, in any wording', () => {
  const c = { id: 'c1', headline: 'Run your business on AI',
    centralIdea: 'AI that does the work.' };
  const f = aiFaults(c, 'concept c1').join('\n');
  assert.match(f, /headline has "AI"/);
  assert.match(f, /centralIdea has "AI"/);
  assert.match(f, /never the headline idea or the emphasis/);
});

test('4yb: AI in a note passes only where the product integrates with '
  + 'AI tools', () => {
  const ok = { id: 'c1', headline: 'Smart systems for every sector',
    shows: 'MubinFlow - Marketing integrates with AI tools.' };
  assert.deepEqual(aiOffences(ok), []);
  assert.deepEqual(factProblems(ok), []);
  const bad = { ...ok, shows: 'Powered by AI.' };
  assert.equal(aiOffences(bad)[0].kind, 'context');
  assert.match(factProblems(bad).join(), /AI is allowed only where/);
});

test('4yb: a concept with no AI at all passes', () => {
  assert.deepEqual(aiFaults({ headline: 'Smart, sector by sector' }, 'x'),
    []);
});

test('4yb: a direction may name AI in context, not as its lead', () => {
  const d = (extra) => ({ headline: 'H', lead: 'L', ...extra });
  const only = (arr) => arr.filter((x) => /AI/.test(x));
  assert.deepEqual(only(directionFaults([d({ proof:
    'It integrates with AI tools.' })], 1)), []);
  assert.match(only(directionFaults([d({ lead: 'Powered by AI' })], 1))
    .join(), /uses "AI"/);
});
