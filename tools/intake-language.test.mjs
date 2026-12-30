// LEDGER 5bf: every order form asks which language, and requires it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
<<<<<<< HEAD
import { intakeSet } from './lib/intake-set.mjs';
||||||| merged common ancestors
=======
import { intakeSet } from './lib/intake-gate.mjs';
>>>>>>> origin/claude/w-fourth-join

const dir = new URL('../org/intake/', import.meta.url);

// an order's form is its service's file with the shared files: a part
// that holds no language line of its own asks it through every-order
test('5bf: every order form requires the language question', () => {
<<<<<<< HEAD
  const services = fs.readdirSync(dir).filter((f) => f.endsWith('.json'))
    .map((f) => f.slice(0, -5)).filter((f) => !f.startsWith('every-'));
  assert.ok(services.length >= 8);
  for (const s of services) {
    const q = intakeSet(s).stages.flatMap((st) => st.questions)
||||||| merged common ancestors
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'));
  assert.ok(files.length >= 8);
  for (const f of files) {
    const set = JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8'));
    const q = set.stages.flatMap((s) => s.questions)
=======
  // every-* are lines the forms share, not a form
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json')
    && !f.startsWith('every-'));
  assert.ok(files.length >= 8);
  for (const f of files) {
    const set = intakeSet(f.replace(/\.json$/, ''));
    const q = set.stages.flatMap((s) => s.questions)
>>>>>>> origin/claude/w-fourth-join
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
