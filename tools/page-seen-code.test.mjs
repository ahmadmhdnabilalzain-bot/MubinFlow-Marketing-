// The figures and links in hidden words that count as a change by
// themselves, and the text files' differing lines (lib/page-seen-code.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { assetsOf, codeOf, otherwise, readOf, textParts }
  from './lib/page-seen-code.mjs';

function of(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'code-'));
  for (const [f, v] of Object.entries(files)) {
    fs.writeFileSync(path.join(dir, f), v);
  }
  return codeOf(dir);
}
const page = (body) => of({ 'index.html': `<!doctype html>${body}` });
const PAD = 'word '.repeat(200);

test('a figure or address in hidden words is a change', () => {
  const same = (a, b) => readOf(page(a).text) === readOf(page(b).text);
  const hid = (s) => `<div hidden>${PAD}${s}</div>`;
  for (const [a, b] of [['AED 500', 'AED 600'], ['+971 4 111', '+971 4 112'],
    ['a@x.ae', 'b@x.ae'], ['1 May 2026', '2 May 2026']]) {
    assert.ok(!same(hid(a), hid(b)), a);
  }
  assert.ok(!same(hid('AED 5') + hid('AED 9'), hid('AED 9') + hid('AED 5')));
  assert.ok(same('<meta name="built" content="1">',
    '<meta name="built" content="2">'));
  assert.ok(same('<!-- 1 --><p>AED 5</p>', '<p>AED 5</p>\n'));
});

test('an address changed in hidden words is a change', () => {
  const at = (s) => readOf(page(`<div hidden><address>${s}</address>`
    + '</div>').text);
  assert.notEqual(at('Al Wasl Road, Dubai'), at('Sheikh Zayed Road, Dubai'));
});

const same = (f, a, b) => f(of(a).text) === f(of(b).text);
const html = (body) => ({ 'index.html': `<!doctype html>${body}` });

test('text a person or a search engine reads is a change', () => {
  for (const [a, b] of [
    ['<div hidden>Al Wasl Road, Dubai</div>',
      '<div hidden>Sheikh Zayed Road, Dubai</div>'],
    ['<script type="application/ld+json">{"streetAddress":"Al Wasl"}'
      + '</script>', '<script type="application/ld+json">{"streetAddress":'
      + '"Jumeirah"}</script>'],
    ['<meta name="description" content="In Deira">',
      '<meta name="description" content="In Karama">'],
    ['<img src="a.png" alt="Deira shop">', '<img src="a.png" alt="Karama">'],
    ['<p title="Deira">x</p>', '<p title="Karama">x</p>'],
    ['<p aria-label="Deira">x</p>', '<p aria-label="Karama">x</p>'],
  ]) assert.ok(!same(readOf, html(a), html(b)), a);
  assert.ok(same(readOf, html('<meta name="built" content="1"><p>A</p>'),
    html('<!-- x --><meta name="built" content="2">\n<p>A\u200b</p>')));
});

test('a changed, added or removed picture, film or font is a change', () => {
  const base = { ...html('<p>A</p>'), 'offer.png': 'red', 'f.woff2': 'one',
    's.css': 'body{color:red}' };
  for (const change of [{ 'offer.png': 'blue' }, { 'f.woff2': 'two' },
    { 'new.mp4': 'film' }, { 'i.svg': '<svg><rect/></svg>' },
    { 's.css': 'body{background:url(other.png)}' }]) {
    assert.ok(!same(assetsOf, base, { ...base, ...change }),
      JSON.stringify(change));
  }
  assert.ok(!same(assetsOf, base, html('<p>A</p>')));
  assert.ok(same(assetsOf, base, { ...base, 's.css': 'body{color:blue}' }));
});

const llms = (day, price = '500') => `# Cafe\n\nLast updated: ${day}\n\n`
  + `- Coffee AED ${price}\n`;
const unchanged = (a, b) => of(a).print === of(b).print
  && !otherwise(of(a).text, of(b).text);

test('the date line of the two llms files is not compared', () => {
  for (const f of ['llms.txt', 'llms-full.txt']) {
    assert.ok(unchanged({ [f]: llms('2026-12-23') },
      { [f]: llms('2026-12-30') }), f);
    assert.ok(!unchanged({ [f]: llms('2026-12-23') },
      { [f]: llms('2026-12-23').replace('Last updated:', 'Last updated') }));
  }
  assert.ok(!unchanged({ 'notes.txt': llms('2026-12-23') },
    { 'notes.txt': llms('2026-12-30') }), 'only in those two files');
});

test('a word changed in a text, xml or markdown file is a change, shown '
  + 'as lines', () => {
  for (const f of ['llms.txt', 'sitemap.xml', 'notes.md', 'robots.txt']) {
    const [a, b] = [{ [f]: 'Coffee AED 500\n' }, { [f]: 'Coffee AED 600\n' }];
    assert.ok(otherwise(of(a).text, of(b).text), f);
    assert.match(textParts(of(a).text, of(b).text).parts.join('\n'),
      /^\+ .*AED 600/m, f);
  }
});
