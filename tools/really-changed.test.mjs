// One rule for "the work really changed" (LEDGER 5dp): spacing, key order,
// the way an Arabic letter is composed and how text is wrapped in JSON
// change nothing; a word, a mark or a number does.
import fs from 'node:fs';
import test from 'node:test';
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import { changed, markOf, howChanged, marksTold }
  from './lib/really-changed.mjs';

/** One list for the tools' rule and the app's mark. */
const CASES = JSON.parse(fs.readFileSync(new URL(
  './lib/really-changed-cases.json', import.meta.url), 'utf8'));
// the app's mark is not on every line yet; where it is, it answers too
const APP = new URL('../packages/engine/src/marketing/talk-mark.ts',
  import.meta.url);
const app = fs.existsSync(APP) ? (await import(APP.href)).marketingMarkOf
  : undefined;

for (const c of CASES) {
  test(`${c.name}: ${c.changed ? 'new work' : 'the same work'}`, () => {
    assert.equal(changed(c.before, c.after), c.changed);
    assert.equal(howChanged(c.before, c.after), c.marks ? 'marks'
      : c.changed ? 'changed' : 'same');
    assert.equal(markOf(c.before) !== markOf(c.after), c.changed);
    if (app) assert.equal(app(c.before) !== app(c.after), c.changed, 'app');
  });
}

test('only the comparison drops them: the work keeps its letters', () => {
  const words = '\u200fThe\u200d price';
  changed(words, 'The price');
  assert.equal(words.length, 11);
  assert.equal(changed('now here', 'nowhere'), true);
  assert.equal(changed(6, '6'), true);
});

test('nothing at all is still a value', () => {
  assert.equal(changed(undefined, undefined), false);
  assert.equal(changed(undefined, ''), true);
});

test('the judge is told which marks changed, and no more', () => {
  assert.equal(marksTold('Book now!', 'Book now'),
    'only these marks changed: removed "!"');
  assert.equal(marksTold('Book now', 'Book now .'),
    'only these marks changed: added "."');
  assert.equal(marksTold('Now, then', 'Now; then'),
    'only these marks changed: removed ",", added ";"');
  assert.equal(marksTold('Book now', 'Book today'), undefined);
  assert.equal(marksTold('Book now', 'Book  now'), undefined);
});
