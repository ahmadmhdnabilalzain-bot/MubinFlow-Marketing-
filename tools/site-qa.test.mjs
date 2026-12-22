// The site QA gate (fix-site-qa): a page that throws, hides a button
// under a veil, carries a dead link or a broken picture is refused with
// a named fault; a clean page passes at 390 and 1440 px.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { siteQaFaults, controlFaults, formFaults }
  from './lib/site-qa.mjs';
import { QA_STANDINS } from './lib/site-build/pages/needs.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'site-qa-'));
const BODY = '<header><a class="b" href="/other.html">Other page</a>'
  + '</header><main><h1>Business systems, made clear.</h1>'
  + '<button class="b" id="go">Book a call</button></main>';
const page = (body = BODY, head = '', name = 'index.html') => {
  const d = fs.mkdtempSync(path.join(dir, 'p-'));
  fs.writeFileSync(path.join(d, 'other.html'), '<!doctype html>'
    + '<title>o</title><p>other</p>');
  fs.writeFileSync(path.join(d, name), '<!doctype html><html lang="en" '
    + `dir="ltr"><head><meta charset="utf-8"><title>t</title><style>`
    + 'body{margin:0;font:18px sans-serif}.b{display:inline-block;'
    + 'padding:14px 20px;margin:8px}</style>'
    + `${head}</head><body>${body}</body></html>`);
  return path.join(d, name);
};

test('a clean page passes at both widths', async () => {
  assert.deepEqual(await siteQaFaults(page()), []);
});

test('a long smooth-scrolling page is read where its controls are',
  async () => {
    const f = await siteQaFaults(page(`${BODY}<div style="height:3000px">`
      + '</div><footer><button class="b">Last</button></footer>',
    '<style>html{scroll-behavior:smooth}</style>'));
    assert.deepEqual(f, []);
  });

test('an uncaught error is refused as a page error', async () => {
  const f = await siteQaFaults(page(BODY,
    '<script>setTimeout(()=>{ nothere.run(); }, 20)</script>'));
  assert.ok(f.some((x) => /^390 px: page error: .*nothere/.test(x)), f);
  assert.ok(f.some((x) => /^1440 px: page error/.test(x)), f);
});

test('a button under a veil is refused as covered', async () => {
  const f = await siteQaFaults(page(`${BODY}<div id="veil" style="`
    + 'position:fixed;inset:0;background:rgba(0,0,0,.1)"></div>'));
  assert.ok(f.some((x) => /control covered: <button#go>.*veil/.test(x)), f);
});

test('a link to nowhere is refused as a dead link', async () => {
  const f = await siteQaFaults(page(`${BODY}<a class="b" href="#">`
    + 'Learn more</a><a class="b" href="/gone.html">Gone</a>'));
  assert.ok(f.some((x) => /dead link: .*Learn more.* href="#"/.test(x)), f);
  assert.ok(f.some((x) => /dead link: .*Gone.*answers 404/.test(x)), f);
});

test('a broken picture is refused as a failed request', async () => {
  const f = await siteQaFaults(page(`${BODY}<img src="/missing.png" `
    + 'alt="Our team" width="200" height="100">'));
  assert.ok(f.some((x) => /request failed: \/missing\.png answers 404/
    .test(x)), f);
});

test('a small control, a bare form and a lost focus ring are named',
  async () => {
    const f = await siteQaFaults(page(`${BODY}<form id="f"><input `
      + 'name="q" aria-label="Search" style="outline:none;width:10px;'
      + 'height:10px;padding:0;border:0"></form>'));
    assert.ok(f.some((x) => /control too small: <input/.test(x)), f);
    assert.ok(f.some((x) => /form without action: <form#f>/.test(x)), f);
    assert.ok(f.some((x) => /keyboard: <input.*no visible focus/.test(x)),
      f);
  });

test('a form with a handler the order supplies is accepted', async () => {
  const body = `${BODY}<form id="f" data-handler="lead"><input name="q" `
    + 'aria-label="Search"></form>';
  const f = await siteQaFaults(page(body), { handlers: ['lead'] });
  assert.ok(!f.some((x) => /form without/.test(x)), f);
});

test('the accessibility read names a missing alt, name, lang, id', async () => {
  const body = '<main><h1>Hi</h1><img src="data:image/gif;base64,R0lGODlh'
    + 'AQABAAAAACw=" width="40" height="40"><button class="b"></button>'
    + '<p id="a">x</p><p id="a">y</p></main>';
  const file = page(body);
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8')
    .replace(' lang="en"', ''));
  const f = await siteQaFaults(file, { widths: [390] });
  for (const re of [/sets no lang/, /has no alt/, /has no name/,
    /id "a" is used twice/]) assert.ok(f.some((x) => re.test(x)), re + f);
});

test('the pure readers name each fault', () => {
  const c = { i: 0, what: '<a> "x"', w: 10, h: 10, covered: false,
    href: '', frag: true, inline: false };
  assert.equal(controlFaults([c]).length, 2);
  // the floor is 44 by 44 px (W-WEB-FIX-SITE, item 5), 8 px apart
  assert.equal(controlFaults([{ ...c, w: 44, h: 44, href: '/a' }]).length,
    0);
  assert.equal(controlFaults([{ ...c, w: 40, h: 44, href: '/a' }]).length,
    1);
  assert.equal(controlFaults([{ ...c, w: 44, h: 44, href: '/a', gap: 7 }])
    .length, 1);
  assert.equal(controlFaults([{ ...c, w: 44, h: 44, href: '/a', gap: 8 }])
    .length, 0);
  assert.equal(controlFaults([{ ...c, inline: true, href: '/a' }]).length,
    0);
  assert.equal(formFaults([{ what: '<form>', action: '', handler: '' }])
    .length, 1);
});

test('the page\'s own touch icon on its live address is not a fault, '
  + 'any other blocked load is', async () => {
  const { ownIcons, isOwnIconBlock } = await import('./lib/site-qa.mjs');
  const html = '<head><link rel="apple-touch-icon" '
    + 'href="https://a.example/apple-touch-icon.png"></head>';
  const icons = ownIcons(html);
  assert.deepEqual(icons, ['https://a.example/apple-touch-icon.png']);
  const csp = (u) => `Loading the image '${u}' violates the following `
    + 'Content Security Policy directive: "img-src \'self\' data: blob:". '
    + 'The action has been blocked.';
  assert.equal(isOwnIconBlock(csp(icons[0]), icons), true);
  assert.equal(isOwnIconBlock(csp('https://evil.example/x.png'), icons),
    false);
  assert.equal(isOwnIconBlock('Uncaught TypeError', icons), false);
});

test('a counted press and a pending app button pass the preview',
  async () => {
    const f = page(`${BODY}<a class="b" id="start" href="`
      + '#client-app-pending">Start</a><script>document.getElementById('
      + "'start').addEventListener('click',()=>navigator.sendBeacon("
      + "'/api/count','x'))</script>");
    assert.deepEqual(await siteQaFaults(f, { ...QA_STANDINS }), []);
    const bare = await siteQaFaults(f);
    assert.ok(bare.some((x) => /dead link: .*Start/.test(x)), bare);
    assert.ok(bare.some((x) => /api\/count/.test(x)), bare);
  });
