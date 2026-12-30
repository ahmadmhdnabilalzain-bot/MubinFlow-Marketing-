// Files that differ with nothing a visitor can see: never "changed"
// (lib/page-seen.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seenDiff, seenOf, seenVerdict } from './lib/page-seen.mjs';
import { build, edit, png, SITE } from './lib/page-seen-testkit.mjs';

// files that differ with nothing that shows: never "unchanged", never
// "changed"
const HIDDEN = {
  'a zero-width mark': edit('index.html', 'your', 'yo\u200bur'),
  'a direction mark': edit('index.html', 'your', '\u200fyour'),
  'a trailing newline': { 'index.html': `${SITE['index.html']}\n\n` },
  'an HTML comment': edit('index.html', '<h1', '<!-- build 8 --><h1'),
  'a newline between two tags': edit('index.html', '<p>AED', '\n\n<p>AED'),
  'a self-closing break': edit('index.html', '<br>', '<br />'),
  'attributes in another order': edit('index.html', 'id="top" class="x"',
    'class="x" id="top"'),
  'an unused class renamed': edit('index.html', 'class="x"', 'class="y9"'),
  'a build stamp in meta and data': edit('index.html', 'content="1">',
    'content="2"><div data-build="9f"></div>'),
  'fetched JSON laid out again': { 'data.json': '{\n  "n": "Book now"\n}' },
  'CSS spaced otherwise': edit('css/a.css', 'color:#111', 'color: #111'),
  'a file nothing uses': { 'img/unused.png': png(1, 1, 1) },
  'text in a hidden block': edit('index.html', '<i id="n">',
    '<div hidden>Secret</div><i id="n">'),
  'a hover rule nothing matches': edit('css/a.css', 'a:hover{color:red}',
    'a:hover{color:red}.none:hover{color:blue}'),
  'a picture only between 700 and 1100 px': edit('css/a.css', 'a:hover',
    '@media (min-width:700px) and (max-width:1100px){h1{color:red}}'
    + 'a:hover'),
  'a dark-scheme colour': edit('css/a.css', 'a:hover',
    '@media (prefers-color-scheme:dark){body{color:red}}a:hover'),
  'an animation colour': edit('css/a.css', 'a:hover',
    '@keyframes k{to{color:red}}h1{animation:k 1s infinite}a:hover'),
  'a site icon': { 'favicon.ico': png(3, 3, 3) },
  'a route of a one-page app': edit('index.html', '<script src="app.js">',
    '<script>if (location.hash === "#/b") n.textContent = "B"</script>'
    + '<script src="app.js">'),
  'words a click brings': edit('index.html', '<script src="app.js">',
    '<script>onclick = () => { n.textContent = "y"; };</script>'
    + '<script src="app.js">'),
};

// the lead's three outcomes: 'unchanged' is the same code once comments,
// white space and attribute order are taken out; 'changed' is something
// measured; 'code' is code that differs with nothing measured showing
const SAME = ['a trailing newline', 'an HTML comment',
  'a newline between two tags', 'a self-closing break',
  'attributes in another order', 'CSS spaced otherwise'];
// seen at 900 px or in the dark, or words a search engine reads, or a
// picture's bytes
const SEEN = ['a picture only between 700 and 1100 px',
  'a dark-scheme colour', 'text in a hidden block', 'a file nothing uses',
  'a site icon'];
const was = await seenOf(build());

for (const [name, change] of Object.entries(HIDDEN)) {
  const want = SAME.includes(name) ? 'unchanged'
    : SEEN.includes(name) ? 'changed' : 'code';
  test(`${want}: ${name}`, async () => {
    const now = await seenOf(build(change));
    assert.equal(seenVerdict(was, now), want, now.cannot
      ?? JSON.stringify(seenDiff(was, now)));
  });
}
