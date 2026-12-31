// Nothing said is cut (LEDGER 5dp): a new cut of text in a tool fails here
// unless tools/words-whole-tools.json names the file and who reads the line.
import { contentOf } from './lib/site-client.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

// a head cut of 100 or more, or of a named limit; or a tail of 30 or more
// characters or lines, or one joined back to words
const CUT = [new RegExp('\\.(?:slice|substring)\\(0,\\s*'
  + '(?:\\d{3,}|[A-Z_]*(?:CHARS|SHOWN|TEXT|VIEW_MAX|WORDS))\\)'),
  /\.slice\(-(?:[3-9]\d|\d{3,})\)/, /\.slice\(-\d+\)\s*\.join\(/];
const here = new URL('./', import.meta.url);
const all = (dir) => fs.readdirSync(new URL(dir, here), {
  withFileTypes: true }).flatMap((e) => (e.isDirectory()
  ? all(`${dir}${e.name}/`) : [`${dir}${e.name}`]));
const files = [...all('lib/'), ...fs.readdirSync(here)]
  .filter((f) => f.endsWith('.mjs') && !f.endsWith('.test.mjs')
    && !f.includes('web-runtime') && f !== 'lib/limits-allow.mjs');
const cuts = (text) => CUT.some((c) => c.test(text));

const CUTS = JSON.parse(fs.readFileSync(new URL('./words-whole-tools.json',
  import.meta.url), 'utf8')).flatMap((r) => r.files.map((file) => ({ file,
  who: r.who.join(' ') })));

test('no tool cuts words; each cut kept says who reads it', () => {
  const allowed = new Set(CUTS.map((r) => r.file));
  assert.ok(CUTS.every((r) => r.who.length > 20));
  const found = files.filter((f) => cuts(fs.readFileSync(
    new URL(f, here), 'utf8')));
  assert.deepEqual(found.filter((f) => !allowed.has(f)), []);
  assert.deepEqual([...allowed].filter((f) => !found.includes(f)), [],
    'a row no line needs is deleted');
});

test('a planted cut is found', () => {
  for (const line of ['why.slice(0, 400)', 'x.slice(0, TALK_CHARS)',
    'text.slice(0, SHOWN)',
    "reply.split('\\n').slice(-6).join(' ')"]) {
    assert.ok(cuts(line), line);
  }
  assert.equal(cuts('list.slice(-1)'), false);
});

test('the client\'s order page gives a long document whole', () => {
  const long = `${'x'.repeat(90_000)}END-OF-DOCUMENT`;
  const { pages } = contentOf({ pages: [{ path: '/', heading: 'Home',
    text: { en: { body: long } } }] });
  assert.equal(pages[0].english, long);
});
