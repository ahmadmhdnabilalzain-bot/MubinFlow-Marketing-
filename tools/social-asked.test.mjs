// LEDGER 4yz: how a client asks for Arabic: in the words of a field
// that states the content language, in either script, in any case.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filmLanguageFaults, languagesAsked, requestedLanguages }
  from './lib/social-languages.mjs';

test('4yz: an answer says Arabic only, both or English', () => {
  for (const s of ['Arabic only', 'ARABIC', 'العربية فقط', 'بالعربي',
    'Modern Standard Arabic', 'no English, Arabic please']) {
    assert.deepEqual(languagesAsked(s), ['ar'], s);
  }
  for (const s of ['English and Arabic', 'both', 'Bilingual',
    'العربية والإنجليزية', 'not only Arabic, English too']) {
    assert.deepEqual(languagesAsked(s), ['en', 'ar'], s);
  }
  for (const s of ['English', 'english only', 'no Arabic',
    'English, without Arabic', 'بدون عربي', 'إنجليزي']) {
    assert.deepEqual(languagesAsked(s), ['en'], s);
  }
  for (const s of ['', 'whatever you think', undefined, 'our market']) {
    assert.equal(languagesAsked(s), undefined, String(s));
  }
});

test('4yz: the form choice, then the chat, the brief, the voice', () => {
  const r = requestedLanguages;
  assert.equal(r({}), undefined);
  assert.deepEqual(r({ form: ['ar'], chat: 'English' }), ['ar']);
  assert.deepEqual(r({ form: ['en'], chat: 'Arabic only' }), ['ar']);
  assert.deepEqual(r({ chat: 'English', voice: 'Arabic' }), ['en']);
  assert.deepEqual(r({ brief: 'English and Arabic' }), ['en', 'ar']);
  assert.deepEqual(r({ voice: 'arabic' }), ['en', 'ar']);
  assert.deepEqual(r({ voice: 'عربي فقط' }), ['ar']);
  assert.equal(r({ voice: 'English' }), undefined);
});

test('5bf: a film in a third language the order lacks is refused', () => {
  const w = { motion: { captions: { lang: 'fr' } } };
  assert.match(filmLanguageFaults(w, ['en'])[0], /"fr" is not a language/);
  assert.deepEqual(filmLanguageFaults(
    { motion: { captions: { lang: 'en' } } }, ['en']), []);
});
