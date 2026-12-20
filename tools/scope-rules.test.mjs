// LEDGER 4rs: English and Arabic are in scope of every website order,
// by default, in the intake, the brief and the build; only a third
// language is an extra. Planted faults are recorded in
// lab/w-q-pay-first/planted-faults.txt.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { extraLanguages, inScope } from './lib/scope-languages.mjs';
import { languagesOf } from './lib/visual-flow-amend.mjs';
import { factsOf } from './lib/read-back.mjs';
import { signedFactsOf } from './lib/concept-signed.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'scope-'));
const amend = (changes) => ({ amendments: [{ date: '2026-12-20', by: 'c',
  said: 's', changes }] });

test('4rs: English and Arabic are always in scope, a third is extra', () => {
  assert.deepEqual(inScope([]), ['en', 'ar']);
  assert.deepEqual(inScope(['en']), ['en', 'ar']);
  assert.deepEqual(inScope(['ur']), ['en', 'ar', 'ur']);
  assert.deepEqual(extraLanguages(['en', 'ur']), ['ur']);
  assert.deepEqual(extraLanguages([]), []);
});

test('4rs: an amendment cannot take English or Arabic out', () => {
  const o = amend([{ kind: 'language', action: 'remove', name: 'ar' },
    { kind: 'language', action: 'remove', name: 'en' },
    { kind: 'language', action: 'add', name: 'ur' }]);
  assert.deepEqual(languagesOf(o).sort(), ['ar', 'en', 'ur']);
  const gone = amend([{ kind: 'language', action: 'add', name: 'ur' },
    { kind: 'language', action: 'remove', name: 'ur' }]);
  assert.deepEqual(languagesOf(gone).sort(), ['ar', 'en']);
  assert.deepEqual(languagesOf({}, ['en']).sort(), ['ar', 'en']);
});

test('4rs: the brief of an English-only request still has both', () => {
  const f = path.join(tmp, 'intake.json');
  fs.writeFileSync(f, JSON.stringify({ version: 2, brief: { Scope:
    'A Home page in English only.' }, deliverables: { list: ['Home'] },
  brandSource: { kind: 'none', colours: [] } }));
  const facts = factsOf({ intake: { kind: 'chat', file: f } });
  assert.deepEqual(facts.languages, ['ar', 'en']);
});

test('4rs: the concept is checked against both, whatever the brief says',
  () => {
    const doc = path.join(tmp, 'brief.json');
    fs.writeFileSync(doc, JSON.stringify({ body: { pages: [],
      languages: { languages: ['en'] } } }));
    const facts = signedFactsOf({ records: [{ artifact: 'website-brief',
      files: [doc] }] });
    assert.deepEqual(facts.languages, ['en', 'arabic']);
  });

test('4rs: the build profile names both languages', () => {
  const src = fs.readFileSync(path.join(import.meta.dirname, 'lib',
    'make-host.mjs'), 'utf8');
  assert.match(src, /languages: inScope\(order\.languages\)/);
});
