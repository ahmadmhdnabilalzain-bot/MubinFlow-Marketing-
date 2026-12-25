// No ask between agents wants it short (LEDGER 5dp): what "words" holds is
// the points of org/talk-content.json, read by holds() in talk-say.mjs.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { holds } from './lib/talk-say.mjs';
import { pointsOf } from './lib/talk-content.mjs';

const SHORT = new RegExp([
  '"(words|answer)":\\s*"?(one|a few) (short )?(line|lines|sentence)',
  'words`? is one line', '\\bin (a few lines|one line)\\b',
  '\\b(Say|Answer)[^.]{0,30}\\ba few lines\\b', 'a few lines in your own',
  'one sentence of your own', 'your own verdict[^.]{0,40}one line',
  '\\b(one|a) (line|sentence): (what|received|that|your)',
  'also say in one sentence',
].join('|'), 'i');

/** The file's own words: split strings joined, comments dropped. */
const said = (text) => text.replace(/^\s*(\/\/|\/\*\*|\*).*$/gm, '')
  .replace(/['`]\s*\+\s*['`]/g, '');

const wantsShort = (text) => SHORT.test(said(text));
const libAsks = () => {
  const dir = new URL('./lib/', import.meta.url);
  const files = fs.readdirSync(dir)
    .filter((f) => f.endsWith('.mjs') && !f.endsWith('testkit.mjs'));
  assert.ok(files.length > 500, `${files.length} seen`);
  return files.filter((f) =>
    wantsShort(fs.readFileSync(new URL(f, dir), 'utf8')));
};

test('no ask in tools/lib wants a short message', () => {
  for (const ask of ["'Answer in a few ' + 'lines.'", 'Answer in one line.',
    '"words": "one line"', 'Also say in one sentence why.']) {
    assert.ok(wantsShort(ask), ask);
  }
  assert.deepEqual(libAsks(), []);
});

test('holds() gives every point of the kind, from the one file', () => {
  const change = pointsOf('change');
  assert.ok(pointsOf('approval').length && change.length);
  for (const p of pointsOf('approval')) {
    assert.ok(holds('approval').includes(p.holds), p.id);
  }
  const both = holds('approval', 'change');
  for (const p of change) assert.ok(both.includes(p.holds));
});
