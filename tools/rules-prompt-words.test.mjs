// LEDGER 4tp: every banned prompt rule fires on its planted prompt and
// a clean prompt passes, so the pre-make gate refuses before any spend.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CLEAN, PLANTED, PROMPT_RULES, promptFaults,
} from './lib/rules-prompt-words.mjs';

test('every rule has a planted prompt and no other', () => {
  assert.deepEqual(Object.keys(PLANTED).sort(),
    PROMPT_RULES.map((r) => r.rule).sort());
});

for (const [rule, prompt] of Object.entries(PLANTED)) {
  test(`prompt rule ${rule} fails its planted prompt`, () => {
    assert.ok(promptFaults(prompt).some((f) => f.rule === rule), prompt);
  });
}

test('a clean studio prompt passes every rule', () => {
  assert.deepEqual(promptFaults(CLEAN), []);
});

test('a prompt that asks for no text and no logos is not refused', () => {
  assert.deepEqual(promptFaults(`${CLEAN}, no text, no logos, no people`),
    []);
});

test('a prompt that asks for a logo is still refused after a no-clause', () => {
  assert.ok(promptFaults('no people, a logo for a bakery')
    .some((f) => f.rule === 'logo-drawn'));
});
