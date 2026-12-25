// LEDGER 5bf (replaces the defaults of 4rs): the languages of an order
// are the ones the client chose; nothing assumes, adds or drops one.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { inScope, orderLanguages } from './lib/scope-languages.mjs';
import { languagesOf } from './lib/visual-flow-amend.mjs';
import { factsOf, taskOf } from './lib/read-back.mjs';
import { signedFactsOf } from './lib/concept-signed.mjs';
import { openedOrder } from './lib/visual-flow-init.mjs';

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

const opened = (languages) => {
  const brief = path.join(tmp, 'standin.md');
  fs.writeFileSync(brief, '# a written brief');
  return openedOrder({ job: 'agency-only', 'stand-in-brief': brief,
    sector: 'consultancy', languages });
};

test('5bf: init records the client\'s answer on the order', () => {
  assert.deepEqual(opened('ar').order.languages, ['ar']);
  assert.deepEqual(opened('en,ar').order.languages, ['en', 'ar']);
  assert.equal(opened(undefined).order.languages, undefined);
});

test('5bf: init refuses an answer that names no language', () => {
  for (const bad of [true, '', 'English please', 'en,,']) {
    assert.match(String(opened(bad).problems), /--languages/);
  }
});

test('5bf: the read-back takes the client\'s answer and shows it', () => {
  const f = path.join(tmp, 'floor.json');
  fs.writeFileSync(f, JSON.stringify({ floor: { language: {
    value: 'Arabic only' } }, brief: { Scope: 'A Home page.' } }));
  const order = { intake: { kind: 'chat', file: f } };
  assert.deepEqual(factsOf(order).languages, ['ar']);
  const { system, task } = taskOf(order);
  assert.match(task, /"languageAnswer":"Arabic only"/);
  assert.doesNotMatch(system, /both languages|\["en","ar"\]/);
});
