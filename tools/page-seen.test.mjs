// What a visitor can see changed (lib/page-seen.mjs): each way a build
// can differ without showing it, and each way it shows.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { seenDiff, seenOf } from './lib/page-seen.mjs';

const SITE = {
  'index.html': '<!doctype html><link href="css/a.css" rel="stylesheet">'
    + '<style>p { margin: 0 }</style><h1>Run your brokerage</h1>'
    + '<p>AED 5</p><img src="img/shop.png?v=1" srcset="img/shop.png 2x">'
    + '<video poster="img/shop.png" src="film.mp4"></video>'
    + '<a href="about/">About</a><a href="https://example.com/">Out</a>'
    + '<script src="app.js"></script>',
  'about/index.html': '<h1>About us</h1><a href="../index.html">Home</a>',
  'css/a.css': 'body { color: #111; background: url(../img/bg.png) }',
  'app.js': 'const pics = "gallery/"; go("Book now");',
  'img/shop.png': 'PNG shop', 'img/bg.png': 'PNG bg',
  'gallery/1.jpg': 'JPG one', 'film.mp4': 'MP4 film',
};

function build(change = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'seen-'));
  for (const [f, v] of Object.entries({ ...SITE, ...change })) {
    if (v === null) continue;
    fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
    fs.writeFileSync(path.join(dir, f), v);
  }
  return dir;
}
const edit = (f, a, b) => ({ [f]: SITE[f].replace(a, b) });
const was = seenOf(build());

const SAME = {
  'the very same folder': {},
  'a zero-width mark': edit('index.html', 'your', 'yo\u200bur'),
  'a mark written as a number': edit('index.html', 'your', 'yo&#8203;ur'),
  'a named mark': edit('index.html', 'your', 'your&rlm;'),
  'a direction mark': edit('index.html', 'your', '\u202byour'),
  'a trailing newline': { 'index.html': `${SITE['index.html']}\n\n` },
  'an HTML comment': edit('index.html', '<h1>', '<!-- build 8 --><h1>'),
  'a CSS comment': edit('css/a.css', 'body', '/* v2 */\nbody'),
  'a comment in a style block': edit('index.html', 'p {', '/* x */p {'),
  'a script comment': edit('app.js', 'go(', '// built today\n  go('),
  'a hidden file added': { '.DS_Store': 'junk' },
  'a file nothing links to': { 'img/unused.png': 'PNG', 'old.html': 'x' },
  'a time stamp beside the pages': { 'build.json': '{"at":"2026"}' },
  'a used picture renamed': { 'img/shop.png': null,
    'img/shop-9f2.png': 'PNG shop',
    'index.html': SITE['index.html'].replaceAll('shop.png', 'shop-9f2.png') },
};

const SHOWS = {
  'one word': edit('index.html', 'Run', 'Grow'),
  'one price': edit('index.html', 'AED 5', 'AED 6'),
  'one colour': edit('css/a.css', '#111', '#222'),
  'a CSS rule that shows': edit('css/a.css', 'body {', 'h1{top:9px} body {'),
  'one picture': { 'img/shop.png': 'PNG other' },
  'a picture the style uses': { 'img/bg.png': 'PNG other' },
  'a film': { 'film.mp4': 'MP4 other' },
  'one link target': edit('index.html', 'example.com/', 'example.org/'),
  'a word on a linked page': edit('about/index.html', 'us', 'them'),
  'a linked page removed': { 'about/index.html': null },
  'a linked page added': { 'more.html': '<p>More</p>',
    'index.html': `${SITE['index.html']}<a href="more.html">More</a>` },
  'words a script shows': edit('app.js', 'Book now', 'Call now'),
  'a picture a script loads by folder': { 'gallery/1.jpg': 'JPG other' },
};

for (const [name, change] of Object.entries(SAME)) {
  test(`not seen: ${name}`, () => {
    assert.equal(seenOf(build(change)).mark, was.mark);
  });
}
for (const [name, change] of Object.entries(SHOWS)) {
  test(`seen: ${name}`, () => {
    assert.notEqual(seenOf(build(change)).mark, was.mark);
  });
}

test('the files that differ are named for the reviewer', () => {
  const now = seenOf(build({ 'img/shop.png': 'PNG other',
    'about/index.html': null }));
  assert.deepEqual(seenDiff(was, now), { added: [],
    removed: ['about/index.html'],
    changed: ['img/shop.png', 'index.html'] });
});

test('a long string in a script names no file and stops nothing', () => {
  const long = `const shader = '${'x/'.repeat(3000)}';`;
  assert.ok(seenOf(build({ 'app.js': long })).mark);
});

test('a folder with no page shows nothing', () => {
  assert.equal(seenOf(path.join(os.tmpdir(), 'no-such-build')), null);
  assert.equal(seenOf(fs.mkdtempSync(path.join(os.tmpdir(), 'e-'))), null);
});
