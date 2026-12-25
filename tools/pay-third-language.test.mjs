// LEDGER 5bf: a language the client names that we do not build (French
// first) is refused before payment, with the reason. It is never
// dropped, and nothing is added for it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { unbuiltLanguages } from './lib/scope-languages.mjs';
import { askProblems } from './lib/pay-first.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'third-lang-'));

const orderWith = (answer) => {
  const file = path.join(dir, 'intake.json');
  fs.writeFileSync(file, JSON.stringify({
    floor: { language: { value: answer } } }));
  return { intake: { kind: 'chat', file }, signed: ['client-brief'] };
};

test('5bf: the named third language is found', () => {
  assert.deepEqual(unbuiltLanguages('French and English'), ['French']);
  assert.deepEqual(unbuiltLanguages('English, Arabic, et Français'),
    ['French']);
  assert.deepEqual(unbuiltLanguages('العربية والفرنسية'), ['French']);
  assert.deepEqual(unbuiltLanguages('Hindi only'), ['Hindi']);
  for (const a of ['English', 'Arabic only', 'both', 'عربي وإنجليزي',
    'Modern Standard Arabic and English', '']) {
    assert.deepEqual(unbuiltLanguages(a), [], a);
  }
});

test('5bf: payment is refused with the reason', () => {
  const said = askProblems(orderWith('French and English')).join(' | ');
  assert.match(said, /French.*not.*built.*English or Arabic/);
});

test('5bf: English or Arabic is not refused for language', () => {
  const said = askProblems(orderWith('Arabic only')).join(' | ');
  assert.doesNotMatch(said, /language/);
});
