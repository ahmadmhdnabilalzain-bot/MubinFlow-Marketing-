// Every part of a page that opens is shown; past what can be shown, the
// build cannot be told, and nothing passes on it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { seenOf } from './lib/page-seen.mjs';

function page(parts) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'parts-'));
  const list = Array.from({ length: parts }, (_, i) =>
    `<details><summary>Q${i}</summary><p>Answer ${i}</p></details>`);
  fs.writeFileSync(path.join(dir, 'index.html'),
    `<meta charset="utf-8"><h1>Questions</h1>${list.join('')}`);
  return dir;
}

test('seventeen openings: each one is shown', async () => {
  const got = await seenOf(page(17));
  assert.equal(got.views['index.html@1440'].states.filter((s) =>
    s.name.startsWith('open ')).length, 17, got.cannot);
});

test('more openings than can be shown: cannot say', async () => {
  const got = await seenOf(page(201));
  assert.match(got.cannot ?? '', /more different effects than/);
});

test('two cards of one kind: each hover is shown', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cards-'));
  fs.writeFileSync(path.join(dir, 'index.html'), '<meta charset="utf-8">'
    + '<style>.c span{display:none}.c:hover span{display:block}</style>'
    + '<h1>Offers</h1><div class="c">One<span>First words</span></div>'
    + '<div class="c">Two<span>Second words</span></div>');
  const got = await seenOf(dir);
  const hovers = got.views['index.html@1440'].states.filter((s) =>
    s.name.startsWith('hover '));
  assert.equal(hovers.length, 2, got.cannot);
});

async function hovers(body) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'links-'));
  fs.writeFileSync(path.join(dir, 'index.html'),
    `<meta charset="utf-8"><h1>Links</h1>${body}`);
  const got = await seenOf(dir);
  assert.equal(got.cannot, undefined);
  return got.views['index.html@1440'].states.filter((s) =>
    s.name.startsWith('hover '));
}
const links = (n, more = () => '') => Array.from({ length: n }, (_, i) =>
  `<a href="#a${i}"${more(i)}>Link ${i}</a> `).join('');
const RED = '<style>a:hover{color:red}</style>';

test('a hundred equal links: one picture, which says for how many',
  async () => {
    const got = await hovers(RED + links(100));
    assert.equal(got.length, 1, got.map((s) => s.name).join());
    assert.match(got[0].name, /99 more parts, the same effect/);
  });

test('the 57th link broken: its own picture', async () => {
  const got = await hovers(`${RED}<style>a:nth-of-type(57):hover`
    + `{color:white}</style>${links(100)}`);
  assert.equal(got.length, 2, got.map((s) => s.name).join());
});

test('an effect made by script on one of sixty: seen', async () => {
  const got = await hovers(RED + links(60, (i) => (i === 40
    ? ` onpointerover="this.append(' Guaranteed')"` : '')));
  assert.equal(got.length, 2, got.map((s) => s.name).join());
});

test('a script effect on a part no style rule names: seen', async () => {
  const got = await hovers('<div id="d">Offer</div><script>'
    + 'document.getElementById("d").addEventListener("pointerover", (e) => '
    + '{ e.target.textContent = "Half price today"; });</script>');
  assert.equal(got.length, 1, got.map((s) => s.name).join());
});

test('one of twelve links on a dark box: its own picture', async () => {
  const got = await hovers('<style>a:hover{color:#222}'
    + '.d{background:#111}</style>' + links(11)
    + '<div class="d"><a href="#d">Dark</a></div>');
  assert.equal(got.length, 2, got.map((s) => s.name).join());
});

test('the same link over a picture is never merged', async () => {
  const got = await hovers('<style>a:hover{color:red}.g{background:'
    + 'linear-gradient(90deg,#fff,#f00)}</style><div class="g">'
    + links(3) + '</div>');
  assert.equal(got.length, 3, got.map((s) => s.name).join());
});

for (const [name, rule] of [['moves it away', 'margin-left:2000px'],
  ['only spaces its letters', 'letter-spacing:8px']]) {
  test(`a hover that ${name}: captured`, async () => {
    const got = await hovers(`<style>.m{display:inline-block}`
      + `.m:hover{${rule}}</style><a class="m" href="#m">Offer now</a>`);
    assert.equal(got.length, 1, got.map((s) => s.name).join());
  });
}

test('a dark ground painted by a part behind: its own picture', async () => {
  const got = await hovers('<style>a:hover{color:#111}.d{position:relative}'
    + '.d::before{content:"";position:absolute;inset:0;background:#111;'
    + 'z-index:-1}</style>' + links(11)
    + '<div class="d"><a href="#d">Dark</a></div>');
  assert.equal(got.length, 2, got.map((s) => s.name).join());
});

/** What the look says of a page with `body`. */
async function looked(body) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'shadow-'));
  fs.writeFileSync(path.join(dir, 'index.html'),
    `<meta charset="utf-8"><h1>Cards</h1>${body}`);
  return seenOf(dir);
}
const shadow = (mode, inside) => '<x-card></x-card><script>'
  + 'customElements.define("x-card", class extends HTMLElement {'
  + 'connectedCallback() { this.attachShadow({ mode: "' + mode + '" })'
  + `.innerHTML = '${inside}'; } });</script>`;
const LINK = '<style>a:hover{color:#fff}</style><a href="#x">Offer</a>';

for (const mode of ['open', 'closed']) {
  test(`a link inside a ${mode} shadow tree: named untried`, async () => {
    const got = await looked(shadow(mode, LINK));
    assert.equal(got.cannot, undefined);
    assert.equal(got.views['index.html@1440'].untried[0].tag, 'x-card');
  });
}

test('a shadow tree with nothing to click is looked at', async () => {
  const got = await looked(shadow('open', '<p>Words only</p>'));
  assert.deepEqual(got.views['index.html@1440'].untried, []);
});

const template = (mode, inside) => `<div><template shadowrootmode="${mode}">`
  + `${inside}</template></div>`;
for (const [name, body] of [
  ['a declarative closed shadow tree', template('closed', LINK)],
  ['a hover rule on a span in a shadow tree', template('open',
    '<style>.s:hover{color:#fff}</style><span class="s">Offer</span>')],
  ['a style adopted by a closed tree', '<x-tag></x-tag><script>'
    + 'const s = new CSSStyleSheet(); s.replaceSync("span:hover{color:red}");'
    + 'customElements.define("x-tag", class extends HTMLElement {'
    + 'connectedCallback() { const r = this.attachShadow({ mode: "closed" });'
    + 'r.adoptedStyleSheets = [s]; r.innerHTML = "<span>Offer</span>"; } });'
    + '</script>'],
  ['a frame with something to click', '<iframe srcdoc="<a href=#x>Offer'
    + '</a>"></iframe>'],
]) {
  test(`${name}: named untried, with its source`, async () => {
    const got = await looked(body);
    assert.equal(got.cannot, undefined);
    const [untried] = got.views['index.html@1440'].untried;
    assert.match(untried.kind, /(shadow tree|frame)/);
    assert.match(untried.source, /Offer/);
  });
}

test('a link wrapped onto a dark line: its own picture', async () => {
  const got = await hovers('<style>a:hover{color:#111}</style>' + links(3)
    + '<p style="width:90px;line-height:30px;background:'
    + 'linear-gradient(#fff 30px,#111 30px)"><a href="#w">Longer words '
    + 'that wrap</a></p>');
  assert.equal(got.length, 2, got.map((s) => s.name).join());
});

test('two equal reveals, one off the screen: two pictures', async () => {
  const card = '<div class="c">Card<span>Call us</span></div>';
  const got = await hovers('<style>.c span{display:none;position:absolute}'
    + '.c:hover span{display:block}.c+.c span{left:-9000px}'
    + '.c{position:relative;height:60px}.c:hover{color:red}</style>'
    + card + card);
  assert.equal(got.length, 2, got.map((s) => s.name).join());
});
