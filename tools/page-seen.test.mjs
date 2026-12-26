// What a visitor can see changed (lib/page-seen.mjs), asked of real pages
// in the real browser: each way a build can differ without showing it,
// and each way it shows.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { seenDiff, seenOf, seenVerdict } from './lib/page-seen.mjs';

/** A plain 40 by 40 picture of one colour. */
function png(r, g, b) {
  const part = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length);
    body.copy(out, 4);
    out.writeUInt32BE(zlib.crc32(body), body.length + 4);
    return out;
  };
  const head = Buffer.from([0, 0, 0, 40, 0, 0, 0, 40, 8, 2, 0, 0, 0]);
  const row = Buffer.from([0, ...Array(40).fill([r, g, b]).flat()]);
  return Buffer.concat([Buffer.from('\x89PNG\r\n\x1a\n', 'latin1'),
    part('IHDR', head), part('IDAT', zlib.deflateSync(Buffer.concat(
      Array(40).fill(row)))), part('IEND', Buffer.alloc(0))]);
}

const SITE = {
  'index.html': '<!doctype html><meta charset="utf-8">'
    + '<meta name="built" content="1">'
    + '<link href="css/a.css" rel="stylesheet">'
    + '<h1 id="top" class="x">Run your brokerage</h1><p>AED 500</p>\n'
    + '<pre>one\ntwo</pre><p>a<br>b</p>'
    + '<img src="img/shop.png" alt="shop" width="40">'
    + '<div id="pic"></div><div id="bg"></div><i id="n"></i>'
    + '<video src="film.mp4#t=1" width="80" height="40"></video>'
    + '<svg width="40" height="40"><use href="i.svg#cart"/></svg>'
    + '<a href="about">About</a> <a href="#top">Up</a>'
    + '<script src="app.js"></script>',
  'about.html': '<meta charset="utf-8"><h1>About us</h1>',
  'ar/index.html': '<meta charset="utf-8"><p dir="rtl">مرحبا</p>',
  'css/a.css': 'body{color:#111}'
    + '#bg{width:40px;height:40px;background:url("../img/bg (1).png")}'
    + 'a:hover{color:red}',
  'app.js': 'const i = 1; const p = new Image();'
    + 'p.src = "img/p-" + i + ".png";'
    + 'document.getElementById("pic").append(p);'
    + 'fetch("data.json").then((r) => r.json())'
    + '.then((d) => { document.getElementById("n").textContent = d.n; });',
  'data.json': '{"n":"Book now"}',
  'img/shop.png': png(200, 0, 0), 'img/bg (1).png': png(0, 200, 0),
  'img/p-1.png': png(0, 0, 200), 'film.mp4': 'MP4 film',
  'i.svg': '<svg xmlns="http://www.w3.org/2000/svg">'
    + '<symbol id="cart"><rect width="40" height="40"/></symbol>'
    + '<symbol id="phone"><circle cx="20" cy="20" r="9"/></symbol></svg>',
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
const edit = (f, a, b) => {
  assert.ok(SITE[f].includes(a), `${f} has ${a}`);
  return { [f]: SITE[f].replace(a, b) };
};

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

test('the build is read at all', () => {
  assert.ok(was.mark, was.cannot);
  assert.equal(Object.keys(was.views).length, 6);
  assert.ok(was.views['index.html@1440'].states.length > 0);
});
// the pointer brings these up, so they may show: never "unchanged"
test('words a mouseenter brings are not unchanged', async () => {
  const now = await seenOf(build(edit('index.html', '<script src="app.js">',
    '<script>document.body.onmouseenter = () => { n.textContent = "x"; };'
    + '</script><script src="app.js">')));
  assert.notEqual(seenVerdict(was, now), 'unchanged');
});

test('only the same files are unchanged', async () => {
  for (const change of [{}, { '.DS_Store': 'junk' }]) {
    const now = await seenOf(build(change));
    assert.equal(seenVerdict(was, now), 'unchanged', now.cannot);
  }
});
for (const [name, change] of Object.entries(HIDDEN)) {
  test(`cannot say: ${name}`, async () => {
    const now = await seenOf(build(change));
    assert.equal(seenVerdict(was, now), 'cannot', now.cannot
      ?? JSON.stringify(seenDiff(was, now)));
  });
}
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

test('the views that differ are named for the reviewer', async () => {
  const now = await seenOf(build({ 'about.html': null,
    ...edit('index.html', 'Run', 'Grow') }));
  const diff = seenDiff(was, now);
  assert.deepEqual(diff.removed, ['about.html@1440', 'about.html@390']);
  assert.deepEqual(diff.changed, ['index.html@1440 (words and picture)',
    'index.html@390 (words and picture)']);
});

test('two takes of one build that differ: cannot say', async () => {
  const now = await seenOf(build({ 'index.html': '<p id="t"></p><script>'
    + 'const k = "n"; const n = +(localStorage[k] || 0) + 1;'
    + 'localStorage[k] = n;'
    + 't.textContent = crypto.randomUUID();</script>' }));
  assert.match(now.cannot, /two takes/);
  assert.equal(now.mark, undefined);
});

test('no page, or no folder: cannot say', async () => {
  assert.match((await seenOf(path.join(os.tmpdir(), 'no-such'))).cannot,
    /not on disk/);
  assert.match((await seenOf(fs.mkdtempSync(path.join(os.tmpdir(), 'e-'))))
    .cannot, /no page/);
});

test('a mark that moves with the time gives the same mark twice', async () => {
  const moving = { 'index.html': '<meta charset="utf-8"><p id="t">Open</p>'
    + '<script>const move = (ms) => { t.style.marginLeft = '
    + '`${(ms / 9) % 300}px`; requestAnimationFrame(move); };'
    + 'requestAnimationFrame(move);</script>' };
  const [a, b] = [await seenOf(build(moving)), await seenOf(build(moving))];
  assert.ok(a.mark, a.cannot);
  assert.equal(a.mark, b.mark);
});
