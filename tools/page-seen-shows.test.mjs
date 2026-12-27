// Each way a build shows that it changed, at rest or when pointed
// at or opened (lib/page-seen.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seenOf, seenVerdict } from './lib/page-seen.mjs';
import { build, edit, png } from './lib/page-seen-testkit.mjs';

const SHOWS = {
  'one word': edit('index.html', 'Run', 'Grow'),
  'newlines inside pre': edit('index.html', 'one\ntwo', 'one\n\ntwo'),
  'a price turned about': edit('index.html', '500', '\u202e500'),
  'one colour': edit('css/a.css', '#111', '#c11'),
  'one picture': { 'img/shop.png': png(9, 9, 9) },
  'a picture named with a space': { 'img/bg (1).png': png(9, 9, 9) },
  'a picture a script names in parts': { 'img/p-1.png': png(9, 9, 9) },
  'another symbol of one drawing': edit('index.html', '#cart', '#phone'),
  'a film': { 'film.mp4': 'MP4 other' },
  'a film cut elsewhere': edit('index.html', '#t=1', '#t=40'),
  'one link target': edit('index.html', 'href="about"', 'href="team"'),
  'a page reached without .html': { 'about.html': '<h1>About them</h1>' },
  'the Arabic page': {
    'ar/index.html': '<meta charset="utf-8"><p dir="rtl">أهلا</p>' },
  'fetched words': { 'data.json': '{"n":"Call now"}' },
  'a hover style': edit('css/a.css', 'color:red', 'color:blue'),
  'a page removed': { 'about.html': null },
};

const was = await seenOf(build());

for (const [name, change] of Object.entries(SHOWS)) {
  test(`seen: ${name}`, async () => {
    const now = await seenOf(build(change));
    assert.ok(now.mark, now.cannot);
    assert.equal(seenVerdict(was, now), 'changed');
  });
}

// what only a pointer, a key or an opening brings up, looked at as such
const STATES = {
  'a hover menu whose words change colour': [
    '.m ul{display:none}.m:hover ul{display:block}.m li{color:#111}',
    '.m ul{display:none}.m:hover ul{display:block}.m li{color:#c11}'],
  'a hover colour set in :root': [
    ':root{--h:#111}.b:hover{background:var(--h)}',
    ':root{--h:#c11}.b:hover{background:var(--h)}'],
  'a focus style': ['button:focus{background:#111}',
    'button:focus{background:#c11}'],
  'words inside closed details': ['details p{color:#111}',
    'details p{color:#c11}'],
};
const PAGE = (css) => ({ 'index.html': '<!doctype html><meta charset='
  + '"utf-8"><style>' + css + '</style><div class="m">Menu<ul><li>One'
  + '</li></ul></div><button class="b">Go</button>'
  + '<details><summary>More</summary><p>Inside</p></details>',
'about.html': null, 'ar/index.html': null });

for (const [name, [a, b]] of Object.entries(STATES)) {
  test(`seen: ${name}`, async () => {
    const [before, after] = [await seenOf(build(PAGE(a))),
      await seenOf(build(PAGE(b)))];
    assert.equal(seenVerdict(before, after), 'changed', after.cannot);
  });
}

test('a page that only sends the visitor on is read by where to', async () => {
  const stub = (to) => ({ 'go.html': '<!doctype html><meta charset="utf-8">'
    + `<meta http-equiv="refresh" content="0; url=${to}">` });
  const [a, b] = [await seenOf(build(stub('about'))),
    await seenOf(build(stub('index.html')))];
  assert.ok(a.mark, a.cannot);
  assert.equal(seenVerdict(a, b), 'changed');
});
