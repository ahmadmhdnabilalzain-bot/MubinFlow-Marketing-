// The plural address of a filed Arabic legal text is proposed, and code
// holds the edit to plural letters inside the same words.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  joined, languageChanges, pluralOnly,
} from './lib/site-legal-language.mjs';
import { legalChangeFaults } from './lib/site-legal-offer.mjs';

const FROM = 'فقط ما ترسله عبر النموذج: اسمك، ورسالتك.';
const TO = 'فقط ما ترسلونه عبر النموذج: اسمكم، ورسالتكم.';
const F = { legal: { privacy: { en: 'Only what you send.', ar: FROM } },
  live: [], products: [] };
const ctx = (to) => ({ cacheDir: fs.mkdtempSync(path.join(os.tmpdir(),
  'lang-')), seat: async () => JSON.stringify({ changes:
  [{ from: FROM, to }] }) });

test('only the address changes', () => {
  assert.equal(pluralOnly(FROM, TO), true);
  assert.equal(pluralOnly('يمكنك سحبها', 'لا يمكنكم سحبها'), false);
  assert.equal(pluralOnly('نبيع بياناتك', 'نسلم بياناتكم'), false);
});

test('the edit is a proposal the guard accepts', async () => {
  const changes = await languageChanges(ctx(TO), F);
  assert.deepEqual(changes.map((c) => [c.why, c.to]), [['language', TO]]);
  assert.deepEqual(legalChangeFaults(F, { legalChanges: changes }), []);
});

test('an edit of substance is refused', async () => {
  await assert.rejects(languageChanges(ctx('لا نرسل شيئًا.'), F),
    /changes more than the address/);
});

test('one sentence carries one proposal', () => {
  const code = { page: 'privacy', language: 'arabic', from: FROM,
    to: FROM.replace('ورسالتك', 'ورسالتك، والمنتج'), why: 'product' };
  const edit = { ...code, to: TO, why: 'language' };
  const [one, ...rest] = joined([code], [edit]);
  assert.equal(rest.length, 0);
  assert.match(one.to, /ترسلونه.*ورسالتكم.*والمنتج/);
});
