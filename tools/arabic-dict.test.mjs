// The Arabic check judges with the dictionary kept in the repo, so the
// result never depends on the installed hunspell-ar version.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DICT_PATH, spell } from './arabic-check.mjs';

test('the vendored dictionary and its licence are present', () => {
  for (const e of ['.aff', '.dic']) {
    assert.ok(fs.existsSync(`${DICT_PATH}${e}`), `missing ar_AE${e}`);
    assert.ok(fs.statSync(`${DICT_PATH}${e}`).size > 100_000);
  }
  assert.ok(fs.existsSync(DICT_PATH.replace('ar_AE',
    'COPYRIGHT-hunspell-ar')));
});

test('the check runs on the vendored dictionary', () => {
  const r = spell([{ id: 'x', ar: 'ذهب الولد الى المدرسة' }]);
  // the dictionary is in the repo; only the program comes from the machine
  assert.equal(r.ran, true, `${r.why}: the hunspell program is needed `
    + '(apt-get install -y hunspell; tools/arabic-tools-setup.sh)');
  assert.equal(r.dictionary, DICT_PATH);
});
