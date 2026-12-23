// The home page after its opening: composed in code from the copy's
// shape; no seat plans it and no screen is shown a second time.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { stageBelow } from './lib/site-build/stage-scenes.mjs';
import { runsOf, shapeOf } from './lib/site-build/stage-shape.mjs';

const both = (t) => ({ en: t, ar: t });
const group = (name, action, screen) => ({ product: both(name),
  live: both('Live'), action: both(action), screens: [screen], to: '/x' });
const groups = [group('Acme - Desk', 'Book Desk', 'desk'),
  group('Acme - Shop', 'Start Shop', 'shop')];
const screens = { desk: { src: 'd.png', w: 20, h: 10 },
  shop: { src: 's.png', w: 20, h: 10 } };
const sec = (h, ...p) => [{ k: 'h2', t: h },
  ...p.map((t) => ({ k: 'p', t }))];
const diff = sec('Why?', 'One system. Not many parts.');
const which = sec('Which?', 'Acme - Desk holds claims. It warns early. '
  + 'Acme - Shop sells.');
const start = sec('Where?', 'Book Desk to see Acme - Desk. Press Start '
  + 'Shop for Acme - Shop. You approve.');
const sections = [diff, which, start];
const home = { about: { heading: both('About'), text: both('We build.') },
  products: groups.map((g) => ({ product: g.product.en,
    line: both('Line.') })) };
const p = { lang: 'en', first: { groups }, screens, links: ['/a', '/b'],
  about: ['/a', '/b'] };
const page = () => stageBelow(sections, p, [], home);
const words = (html) => html.replace(/<svg[\s\S]*?<\/svg>/g, ' ')
  .replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');

test('it opens on what the company is, then the tours, then the rest', () => {
  const html = page();
  const at = ['st-company', 'class="tr ', 'st-words-only', 'st-places',
    'st-paths'].map((c) => html.indexOf(c));
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
  assert.ok(at[0] > 0);
});

test('the shape comes from the words, not from the words used', () => {
  assert.deepEqual([diff, which, start].map((s) => shapeOf(s, groups)),
    ['words', 'places', 'paths']);
  assert.equal(shapeOf([...diff, { k: 'li', t: 'x' }], groups), 'other');
});

test('each product’s sentences run together, in the copy’s order', () => {
  assert.deepEqual(runsOf(which, groups, 'en')[0], [
    { i: 0, text: 'Acme - Desk holds claims. It warns early.' },
    { i: 1, text: 'Acme - Shop sells.' }]);
});

test('composed sections keep every word, one paragraph each', () => {
  const html = page();
  for (const s of sections) {
    for (const n of s) assert.ok(words(html).includes(n.t), n.t);
  }
  const part = (cls) => new RegExp(`st-${cls}"[\\s\\S]*?</section>`)
    .exec(html)[0];
  assert.equal(part('places').match(/<p>/g).length, 1);
  assert.equal(part('places').match(/class="st-who/g).length, 2);
  assert.match(part('places'), /<a href="\/a"><span class="st-name">/);
  // the buttons are the closing scene's: each stands once there
  assert.doesNotMatch(part('paths') + part('places'), /class="btn/);
  assert.equal(part('words-only').match(/<p>/g).length, 1);
});

test('after the tours no screen is shown again', () => {
  const html = page();
  const after = html.slice(html.indexOf('st-words-only'));
  assert.doesNotMatch(after, /<img|<picture/);
});

test('motion sits behind the reader’s choice; no columns', () => {
  const css = fs.readFileSync(new URL('./lib/site-build/stage-flow.css',
    import.meta.url), 'utf8');
  assert.doesNotMatch(css, /animation:(?!none)/);
  assert.doesNotMatch(css, /(^|[;{])\s*columns\s*:/m);
});

test('a section opens on a hairline: no gold bar, no haze band', () => {
  for (const file of ['stage-flow.css', 'scenes.css']) {
    const css = fs.readFileSync(new URL(`./lib/site-build/${file}`,
      import.meta.url), 'utf8');
    assert.match(css, /#5b6471/);
    assert.doesNotMatch(css, /var\(--accent\)|gradient|box-reflect/);
  }
});

test('the demo label is quiet: no solid box', () => {
  for (const [file, rule] of [['stage.css', /\.st p\.st-note,[^{]*\{[^}]*\}/],
    ['pages/product.css', /p\.pp-demo\{[^}]*\}/]]) {
    const found = rule.exec(fs.readFileSync(new URL(
      `./lib/site-build/${file}`, import.meta.url), 'utf8'))[0];
    assert.doesNotMatch(found, /background/);
    assert.match(found, /color:var\(--muted\)/);
  }
});
