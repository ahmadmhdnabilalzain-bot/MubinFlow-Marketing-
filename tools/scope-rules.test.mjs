// LEDGER 5bf (replaces the defaults of 4rs): the languages of an order
// are the ones the client chose; nothing assumes, adds or drops one.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { inScope, orderLanguages } from './lib/scope-languages.mjs';
import { languagesOf } from './lib/visual-flow-amend.mjs';
import { factsOf } from './lib/read-back.mjs';
import { signedFactsOf } from './lib/concept-signed.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'scope-'));
const amend = (changes) => ({ amendments: [{ date: '2026-12-20', by: 'c',
  said: 's', changes }] });

test('5bf: only the languages the client chose are in scope', () => {
  assert.deepEqual(inScope([]), []);
  assert.deepEqual(inScope(['en']), ['en']);
  assert.deepEqual(inScope(['ur', 'ur']), ['ur']);
});

test('5bf: an amendment adds or takes out what the client says', () => {
  const o = amend([{ kind: 'language', action: 'remove', name: 'ar' },
    { kind: 'language', action: 'add', name: 'ur' }]);
  assert.deepEqual(languagesOf(o, ['en', 'ar']).sort(), ['en', 'ur']);
  assert.deepEqual(languagesOf({}, ['en']), ['en']);
  assert.deepEqual(languagesOf({}), []);
});

test('5bf: an English-only request stays English only', () => {
  const f = path.join(tmp, 'intake.json');
  fs.writeFileSync(f, JSON.stringify({ version: 2, brief: { Scope:
    'A Home page in English only.' }, deliverables: { list: ['Home'] },
  brandSource: { kind: 'none', colours: [] } }));
  const facts = factsOf({ intake: { kind: 'chat', file: f } });
  assert.deepEqual(facts.languages, ['en']);
});

test('5bf: the concept is checked against the brief\'s languages', () => {
  const doc = path.join(tmp, 'brief.json');
  fs.writeFileSync(doc, JSON.stringify({ body: { pages: [],
    languages: { languages: ['en'] } } }));
  const facts = signedFactsOf({ records: [{ artifact: 'website-brief',
    files: [doc] }] });
  assert.deepEqual(facts.languages, ['en']);
});

test('5bf: the build profile takes the client\'s answer, or none', () => {
  const f = path.join(tmp, 'answer.json');
  fs.writeFileSync(f, JSON.stringify({ floor: { language: {
    value: 'Arabic only' } } }));
  const order = { intake: { kind: 'chat', file: f } };
  assert.deepEqual(orderLanguages(order), ['ar']);
  assert.deepEqual(orderLanguages({ ...order, languages: ['en'] }), ['en']);
  assert.throws(() => orderLanguages({}), /has not said which language/);
  const src = fs.readFileSync(path.join(import.meta.dirname, 'lib',
    'make-host.mjs'), 'utf8');
  assert.match(src, /languages: orderLanguages\(order\)/);
});
