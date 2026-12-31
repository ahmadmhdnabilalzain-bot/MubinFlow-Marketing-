// LEDGER 5bf: every order form asks which language, and requires it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { intakeSet } from './lib/intake-set.mjs';

const chats = JSON.parse(fs.readFileSync(
  new URL('../org/service-chats.json', import.meta.url), 'utf8'));

// an order's form is its service's file with the shared files
test('5bf: every order form requires the language question', () => {
  const services = chats.services.map((s) => s.intake);
  assert.equal(services.length, 5);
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
