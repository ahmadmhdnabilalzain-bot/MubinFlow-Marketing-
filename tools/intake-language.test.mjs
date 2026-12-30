// LEDGER 5bf: every order form asks which language, and requires it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { intakeSet } from './lib/intake-set.mjs';

const dir = new URL('../org/intake/', import.meta.url);

// an order's form is its service's file with the shared files: a part
// that holds no language line of its own asks it through every-order
test('5bf: every order form requires the language question', () => {
  // every-* are lines the forms share, not a form
  const services = fs.readdirSync(dir).filter((f) => f.endsWith('.json'))
    .map((f) => f.slice(0, -5)).filter((f) => !f.startsWith('every-'));
  assert.ok(services.length >= 8);
  for (const s of services) {
    const q = intakeSet(s).stages.flatMap((st) => st.questions)
      .find((x) => x.field === 'language');
    assert.equal(q?.required, true, `${s} does not require it`);
  }
});

test('5bf: the chat never picks a language for a silent client', async () => {
  const { stagedChatRules } =
    await import('../packages/runner/src/intake-stages.ts');
  const rules = stagedChatRules('website');
  assert.match(rules, /never[^.]*recommend[^.]*language/i);
  assert.match(rules, /order waits/i);
});

test('5bf: the chat says which languages we build', async () => {
  const { stagedChatRules } =
    await import('../packages/runner/src/intake-stages.ts');
  assert.match(stagedChatRules('website'),
    /English or Arabic[^.]*another language/i);
});
