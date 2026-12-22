// No reply-time promise in any form's words, for any client: what the
// visitor reads after sending says it arrived and nothing about when.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const lines = (lang) => JSON.parse(fs.readFileSync(new URL(
  `../org/client-arabic/${lang}.json`, import.meta.url), 'utf8'))['site-forms'];
const PROMISE = /\bsoon\b|\bshortly\b|within \d|قريب|خلال/i;

for (const lang of ['en', 'ar']) {
  test(`site form words promise no reply time (${lang})`, () => {
    const all = Object.values(lines(lang)).map((v) => [v].flat().join(''));
    assert.deepEqual(all.filter((v) => PROMISE.test(v)), []);
  });
}
